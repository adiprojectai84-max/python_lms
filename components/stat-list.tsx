import { formatMinutes } from "@/lib/format";
import type { Progress } from "@/lib/progress";

// Ringkasan angka di Dashboard dan Progress Belajar.
export function StatList({ progress }: { progress: Progress }) {
  const { modules, modulesDone, minutesDone, minutesLeft } = progress;
  const stats = [
    { label: "Modul selesai", value: String(modulesDone), note: `dari ${modules.length} modul` },
    { label: "Sisa modul", value: String(modules.length - modulesDone), note: "belum selesai" },
    { label: "Sudah dipelajari", value: formatMinutes(minutesDone), note: "perkiraan waktu belajar" },
    { label: "Sisa waktu belajar", value: formatMinutes(minutesLeft), note: "perkiraan sampai selesai" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="card p-4 sm:p-5">
          <dt className="text-sm font-medium text-muted">{stat.label}</dt>
          <dd className="mt-1.5 text-lg font-bold tracking-tight sm:text-2xl">{stat.value}</dd>
          <dd className="mt-0.5 text-xs text-muted">{stat.note}</dd>
        </div>
      ))}
    </dl>
  );
}
