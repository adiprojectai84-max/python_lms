import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { requireAdmin } from "@/lib/auth";
import { dateInWib, formatWib } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Log Akses" };

const PAGE_SIZE = 25;

type Filter = { q: string; dari: string; sampai: string };
type LogRow = { id: number; email: string; action: string; accessed_at_wib: string };

const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");
const date = (value: string | string[] | undefined) => {
  const day = text(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : "";
};

function hrefWith(filter: Partial<Filter>, page = 1) {
  const params = new URLSearchParams(Object.entries(filter).filter(([, value]) => value));
  if (page > 1) params.set("hal", String(page));
  return `/log-akses${params.size ? `?${params}` : ""}`;
}

async function getLogs({ q, dari, sampai }: Filter, page: number) {
  const supabase = await createClient();
  let query = supabase.from("access_logs").select("id, email, action, accessed_at_wib", { count: "exact" });
  if (q) query = query.ilike("email", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (dari) query = query.gte("accessed_at_wib", dari);
  if (sampai) query = query.lte("accessed_at_wib", `${sampai}T23:59:59.999999`);

  const start = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query
    .order("accessed_at_wib", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + PAGE_SIZE - 1);
  // PGRST103: nomor halaman melewati baris terakhir.
  if (error && error.code !== "PGRST103") throw new Error(`Gagal membaca log akses: ${error.message}`);
  return { rows: (data ?? []) as LogRow[], total: count ?? 0 };
}

export default async function AccessLogPage({ searchParams }: PageProps<"/log-akses">) {
  await requireAdmin();
  const params = await searchParams;
  const filter = { q: text(params.q), dari: date(params.dari), sampai: date(params.sampai) };
  const page = Math.max(1, Math.trunc(Number(text(params.hal))) || 1);
  const { rows, total } = await getLogs(filter, page);

  const today = dateInWib();
  const presets = [
    { label: "Hari ini", dari: today, sampai: today },
    { label: "7 hari", dari: dateInWib(new Date(), -6), sampai: today },
    { label: "30 hari", dari: dateInWib(new Date(), -29), sampai: today },
    { label: "Semua", dari: "", sampai: "" },
  ];
  const start = (page - 1) * PAGE_SIZE;

  return (
    <>
      <PageTitle title="Log Akses">Setiap login yang berhasil dicatat otomatis oleh database. Semua waktu dalam WIB.</PageTitle>

      <section className="card overflow-hidden">
        <div className="space-y-4 border-b border-line p-5">
          {/* key: isi ulang kolom saat filter diganti lewat tombol pintas. */}
          <form key={JSON.stringify(filter)} action="/log-akses" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem_auto] lg:items-end">
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="q" className="label">
                Email
              </label>
              <input id="q" name="q" type="search" defaultValue={filter.q} placeholder="Sebagian email juga bisa" className="field" />
            </div>
            <div>
              <label htmlFor="dari" className="label">
                Dari tanggal
              </label>
              <input id="dari" name="dari" type="date" defaultValue={filter.dari} max={today} className="field" />
            </div>
            <div>
              <label htmlFor="sampai" className="label">
                Sampai tanggal
              </label>
              <input id="sampai" name="sampai" type="date" defaultValue={filter.sampai} max={today} className="field" />
            </div>
            <button className="btn-primary sm:col-span-2 lg:col-span-1">Terapkan</button>
          </form>
          <ul aria-label="Rentang tanggal cepat" className="flex flex-wrap gap-2">
            {presets.map((preset) => {
              const active = preset.dari === filter.dari && preset.sampai === filter.sampai;
              return (
                <li key={preset.label}>
                  <Link
                    href={hrefWith({ q: filter.q, dari: preset.dari, sampai: preset.sampai })}
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold ${active ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-paper hover:text-ink"}`}
                  >
                    {preset.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-paper text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="hidden px-3 py-3 font-semibold sm:table-cell">Waktu (WIB)</th>
                  <th className="px-5 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3 font-medium break-all">
                      {row.email}
                      <span className="block font-normal text-muted tabular-nums sm:hidden">{formatWib(row.accessed_at_wib)} WIB</span>
                    </td>
                    <td className="hidden px-3 py-3 whitespace-nowrap tabular-nums sm:table-cell">{formatWib(row.accessed_at_wib)}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-md bg-brand-soft px-2 py-1 text-xs font-bold text-brand-dark">{row.action}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-14 text-center text-muted">Tidak ada login yang cocok dengan filter ini.</p>
        )}

        {total > 0 && (
          <nav aria-label="Halaman log" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-sm">
            <p className="text-muted tabular-nums">
              {rows.length ? `${start + 1} sampai ${start + rows.length} dari ${total} catatan` : `${total} catatan`}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={hrefWith(filter, page - 1)} className="btn-quiet">
                  Sebelumnya
                </Link>
              )}
              {start + rows.length < total && rows.length > 0 && (
                <Link href={hrefWith(filter, page + 1)} className="btn-quiet">
                  Berikutnya
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>
    </>
  );
}
