export default function Loading() {
  return (
    <div role="status" aria-label="Memuat halaman" className="animate-pulse space-y-5">
      <div className="h-8 w-56 rounded-lg bg-slate-200" />
      <div className="h-40 rounded-xl bg-slate-200/70" />
      <div className="h-64 rounded-xl bg-slate-200/70" />
    </div>
  );
}
