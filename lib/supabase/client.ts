import { createBrowserClient } from "@supabase/ssr";

// Untuk Client Component. Login dilakukan dari browser supaya batas percobaan dihitung per pengunjung.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
