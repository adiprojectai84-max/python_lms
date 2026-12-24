import Link from "next/link";

export function NotFoundMessage() {
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Alamatnya salah, atau halaman ini tidak tersedia untuk akunmu.</p>
      <Link href="/dashboard" className="btn-primary mt-6">
        Ke Dashboard
      </Link>
    </div>
  );
}
