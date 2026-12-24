import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safePath } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

// Tujuan tautan di email konfirmasi dan pemulihan password: tukar kodenya dengan sesi login.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const { error } = code ? await (await createClient()).auth.exchangeCodeForSession(code) : { error: true };
  redirect(error ? "/login?tautan=gagal" : safePath(searchParams.get("next")));
}
