import { ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { ProgressBar } from "@/components/progress-bar";
import { StatList } from "@/components/stat-list";
import { requireUser } from "@/lib/auth";
import { getModule, lessonHref } from "@/lib/curriculum";
import { getNotices, getProgress, type Progress } from "@/lib/progress";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [user, progress] = await Promise.all([requireUser(), getProgress()]);
  const { overall, levels } = progress;

  return (
    <>
      <PageTitle title={`Halo, ${user.name}`}>
        {overall.done ? `${overall.done} dari ${overall.total} materi sudah kamu selesaikan.` : "Mulai dari materi pertama, lalu lanjutkan sesuai kecepatanmu."}
      </PageTitle>

      <div className="space-y-6">
        <section className="card grid gap-7 p-6 sm:p-7 md:grid-cols-[1fr_16rem] md:items-center md:gap-10">
          <NextStep progress={progress} />
          <div>
            <p className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-muted">Progres keseluruhan</span>
              <span className="text-3xl font-bold tracking-tight tabular-nums">{overall.percent}%</span>
            </p>
            <ProgressBar percent={overall.percent} label="Progres keseluruhan" className="mt-3 h-2.5" />
          </div>
        </section>

        <StatList progress={progress} />

        <section>
          <h2 className="mb-3 text-lg font-bold">Progres per level</h2>
          <ul className="card divide-y divide-line">
            {levels.map((level) => (
              <li key={level.number}>
                <Link href={`/kurikulum#level-${level.number}`} className="flex items-center gap-4 p-5 transition hover:bg-paper">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="font-semibold">
                        Level {level.number}: {level.title}
                      </span>
                      <span className="text-sm text-muted tabular-nums">
                        {level.done} dari {level.total} materi, <b className="text-ink">{level.percent}%</b>
                      </span>
                    </p>
                    <ProgressBar percent={level.percent} label={`Progres Level ${level.number}`} className="mt-3" />
                  </div>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

// Satu hal yang paling berguna dikerjakan sekarang.
function NextStep({ progress }: { progress: Progress }) {
  const { nextLesson, overall } = progress;
  if (nextLesson) {
    const parent = getModule(nextLesson.id.split("/")[0])!;
    return (
      <div>
        <p className="text-sm font-medium text-muted">
          Modul {parent.number}: {parent.title}
        </p>
        <h2 className="mt-1 text-xl font-bold">{nextLesson.title}</h2>
        <p className="mt-1 text-sm text-muted">Sekitar {nextLesson.minutes} menit</p>
        <Link href={lessonHref(nextLesson.id)} className="btn-primary mt-5">
          {overall.done ? "Lanjutkan belajar" : "Mulai belajar"} <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    );
  }

  const quiz = getNotices(progress).at(0);
  return (
    <div>
      <h2 className="text-xl font-bold">Semua materi selesai</h2>
      <p className="mt-1 text-muted">{quiz ? `Masih ada kuis yang menunggu. ${quiz.title}.` : "Semua kuis juga sudah lulus. Kerja bagus!"}</p>
      <Link href={quiz?.href ?? "/progress"} className="btn-primary mt-5">
        {quiz ? "Kerjakan kuis" : "Lihat hasil belajar"} <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}
