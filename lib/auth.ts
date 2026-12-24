import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type User = { id: string; email: string; name: string; isAdmin: boolean };

// Pengguna yang sedang login. Dipanggil di setiap halaman dan Server Action; hasilnya dipakai ulang dalam satu permintaan.
export const requireUser = cache(async (): Promise<User> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { sub: id, email = "" } = data.claims;
  const { data: profile, error } = await supabase.from("profiles").select("full_name, role").eq("id", id).maybeSingle();
  if (error) throw new Error(`Gagal membaca profil: ${error.message}`);

  return { id, email, name: profile?.full_name || email.split("@")[0], isAdmin: profile?.role === "admin" };
});

// Halaman admin tidak mengaku ada kepada pengguna biasa. Datanya sendiri dijaga oleh RLS.
export async function requireAdmin() {
  const user = await requireUser();
  if (!user.isAdmin) notFound();
  return user;
}
