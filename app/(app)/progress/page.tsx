import type { Metadata } from "next";
import Link from "next/link";
import { ActivityChart, QuizChart } from "@/components/charts";
import { PageTitle } from "@/components/page-title";
import { ProgressBar } from "@/components/progress-bar";
import { StatList } from "@/components/stat-list";
import { dateInWib } from "@/lib/format";
import { getProgress, PASSING_PERCENT, type Progress } from "@/lib/progress";

export const metadata: Metadata = { title: "Progress Belajar" };

const DAYS = 14;

// Jumlah materi yang diselesaikan setiap hari (WIB), termasuk hari yang kosong.
function countPerDay(completed: Progress["completed"]) {
  const dates = [...completed.values()].map((value) => dateInWib(value));
  return Array.from({ length: DAYS }, (_, index) => {
    const date = dateInWib(new Date(), index - DAYS + 1);
    const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(date));
    return { day, lessons: dates.filter((item) => item === date).length };
  });
}

export default async function ProgressPage() {
  const progress = await getProgress();
  const { modules, overall, completed } = progress;
  const activity = countPerDay(completed);
  const recent = activity.reduce((sum, item) => sum + item.lessons, 0);
  const quizzes = modules.flatMap(({ module, quiz }) => (quiz ? [{ title: module.title, percent: quiz.percent }] : []));

  return (
    <>
      <PageTitle title="Progress Belajar">
        {overall.done} dari {overall.total} materi selesai ({overall.percent}%).
      </PageTitle>

      <div className="space-y-6">
        <StatList progress={progress} />

        <div className="grid items-start gap-6 xl:grid-cols-2">
          <section className="card p-5 sm:p-6">
            <h2 className="font-bold">Materi selesai per hari</h2>
            <p className="mb-5 text-sm text-muted">
              {recent} materi dalam {DAYS} hari terakhir
            </p>
            {recent ? <ActivityChart data={activity} /> : <Empty>Belum ada materi yang selesai belakangan ini. Tandai satu materi untuk memulai.</Empty>}
          </section>
          <section className="card p-5 sm:p-6">
            <h2 className="font-bold">Nilai terbaik kuis</h2>
            <p className="mb-5 text-sm text-muted">
              {quizzes.length} dari {modules.length} kuis sudah dikerjakan
            </p>
            {quizzes.length ? <QuizChart data={quizzes} passingPercent={PASSING_PERCENT} /> : <Empty>Nilaimu muncul di sini setelah mengerjakan kuis pertama.</Empty>}
          </section>
        </div>

        <section className="card overflow-hidden">
          <h2 className="p-5 pb-3 font-bold sm:px-6">Rincian per modul</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-line bg-paper text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold sm:px-6">Modul</th>
                  <th className="px-3 py-3 font-semibold sm:w-64">Materi</th>
                  <th className="px-5 py-3 text-right font-semibold sm:px-3">Nilai kuis</th>
                  <th className="hidden px-5 py-3 text-right font-semibold sm:table-cell sm:px-6">Percobaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {modules.map(({ module, quiz, done, total, percent }) => (
                  <tr key={module.slug}>
                    <td className="px-5 py-3 sm:px-6">
                      <Link href={`/kurikulum/${module.slug}`} className="font-semibold hover:text-brand hover:underline">
                        {module.number}. {module.title}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <span className="flex items-center gap-3">
                        <ProgressBar percent={percent} label={`Progres ${module.title}`} className="hidden flex-1 sm:block" />
                        <span className="whitespace-nowrap text-muted sm:w-12 sm:text-right">
                          {done} / {total}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right sm:px-3">{quiz ? `${quiz.percent}%` : "–"}</td>
                    <td className="hidden px-5 py-3 text-right sm:table-cell sm:px-6">{quiz ? quiz.attempts : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="grid min-h-40 place-items-center rounded-xl bg-paper px-6 text-center text-sm text-muted">{children}</p>;
}
