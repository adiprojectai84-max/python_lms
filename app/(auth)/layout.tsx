import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-8">
        <Logo href="/login" />
      </div>
      <div className="card p-6 sm:p-8">{children}</div>
      <p className="mt-6 text-center text-sm text-muted">Dari dasar Python sampai machine learning, dengan progres yang tersimpan di akunmu.</p>
    </main>
  );
}
