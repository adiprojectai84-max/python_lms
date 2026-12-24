import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/daftar", "/lupa-password", "/auth/"];

// Berjalan sebelum setiap halaman: memperbarui sesi login dan mengarahkan tamu ke halaman login.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return new NextResponse(
      "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi. Ikuti README.md bagian Supabase.",
      { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Jangan taruh kode apa pun di antara pembuatan klien dan getClaims().
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  if (!isSignedIn && !isPublic) {
    const target = new URL("/login", request.url);
    if (pathname !== "/") target.searchParams.set("next", pathname + search);
    return redirect(target, response);
  }
  if (isSignedIn && isPublic && !pathname.startsWith("/auth/")) {
    return redirect(new URL("/dashboard", request.url), response);
  }
  return response;
}

// Cookie sesi yang baru diperbarui harus ikut di respons pengalihan.
function redirect(target: URL, from: NextResponse) {
  const response = NextResponse.redirect(target);
  from.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  response.headers.set("cache-control", "private, no-store");
  return response;
}

export const config = {
  // Lewati berkas statis, gambar, dan dataset.
  matcher: ["/((?!_next/|data/|figures/|.*\\.(?:svg|png|ico|csv)$).*)"],
};
