"use client";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="card mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
      <p className="mt-2 text-muted">Server sedang tidak bisa mengambil datamu. Progres yang sudah tersimpan tetap aman.</p>
      <button type="button" onClick={retry} className="btn-primary mt-6">
        Coba lagi
      </button>
    </div>
  );
}
