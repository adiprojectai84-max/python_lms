import type { Metadata } from "next";
import { signOut } from "@/app/(app)/actions";
import { PageTitle } from "@/components/page-title";
import { NameForm, PasswordForm } from "@/components/settings-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function SettingsPage({ searchParams }: PageProps<"/pengaturan">) {
  const [user, { ganti }] = await Promise.all([requireUser(), searchParams]);
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Pengaturan">Kelola nama, password, dan sesi login akunmu.</PageTitle>
      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="font-bold">Profil</h2>
          <p className="mt-1 mb-5 text-sm break-words text-muted">
            Masuk sebagai {user.email} ({user.isAdmin ? "Admin" : "Siswa"})
          </p>
          <NameForm name={user.name} />
        </section>
        <section className="card p-6">
          <h2 className="font-bold">Password</h2>
          <p className="mt-1 mb-5 text-sm text-muted">{ganti === "password" ? "Buat password baru untuk menyelesaikan pemulihan akun." : "Minimal 8 karakter."}</p>
          <PasswordForm autoFocus={ganti === "password"} />
        </section>
        <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="font-bold">Keluar</h2>
            <p className="mt-1 text-sm text-muted">Progresmu tetap tersimpan di akun.</p>
          </div>
          <form action={signOut}>
            <button className="btn-quiet">Keluar dari perangkat ini</button>
          </form>
        </section>
      </div>
    </div>
  );
}
