import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { ProgressBar } from "@/components/progress-bar";
import { formatMinutes } from "@/lib/format";
import { getProgress, type ModuleProgress } from "@/lib/progress";

export const metadata: Metadata = { title: "Kurikulum" };

export default async function CurriculumPage() {
  const { levels, modules, overall } = await getProgress();
  return (
    <>
      <PageTitle title="Kurikulum">
        {modules.length} modul dan {overall.total} materi dalam tiga level. Ikuti berurutan, atau langsung buka yang kamu butuhkan.
      </PageTitle>

      <div className="space-y-12">
        {levels.map((level) => (
          <section key={level.number} id={`level-${level.number}`}>
            <div className="mb-5 grid gap-x-10 gap-y-3 md:grid-cols-[1fr_16rem] md:items-end">
              <div>
                <h2 className="text-lg font-bold">
                  Level {level.number}: {level.title}
                </h2>
                <p className="mt-0.5 text-sm text-muted">{level.summary}</p>
              </div>
              <div>
                <p className="mb-2 flex justify-between text-sm text-muted tabular-nums">
                  {level.done} dari {level.total} materi <b className="text-ink">{level.percent}%</b>
                </p>
                <ProgressBar percent={level.percent} label={`Progres Level ${level.number}`} />
              </div>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {level.modules.map((item) => (
                <li key={item.module.slug}>
                  <ModuleCard item={item} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function ModuleCard({ item }: { item: ModuleProgress }) {
  const { module, done, total, percent } = item;
  return (
    <Link href={`/kurikulum/${module.slug}`} className="card-link flex h-full flex-col p-5">
      <span className="text-sm font-medium text-muted">Modul {module.number}</span>
      <h3 className="mt-0.5 font-bold">{module.title}</h3>
      <p className="mt-1.5 mb-5 flex-1 text-sm text-muted">{module.summary}</p>
      <ProgressBar percent={percent} label={`Progres ${module.title}`} />
      <p className="mt-2.5 flex justify-between text-xs text-muted tabular-nums">
        <span>{done === total ? <b className="text-good">Selesai</b> : `${done} dari ${total} materi`}</span>
        <span>{formatMinutes(module.minutes)}</span>
      </p>
    </Link>
  );
}
