import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { getProgress, PASSING_PERCENT, type QuizResult } from "@/lib/progress";

export const metadata: Metadata = { title: "Latihan & Kuis" };

export default async function QuizListPage() {
  const { levels } = await getProgress();
  return (
    <>
      <PageTitle title="Latihan & Kuis">
        Setiap modul punya satu latihan dengan solusi dan satu kuis. Nilai minimal untuk lulus {PASSING_PERCENT}%, dan kuis boleh diulang kapan saja.
      </PageTitle>
      <div className="space-y-8">
        {levels.map((level) => (
          <section key={level.number}>
            <h2 className="mb-3 text-lg font-bold">
              Level {level.number}: {level.title}
            </h2>
            <ul className="card divide-y divide-line overflow-hidden">
              {level.modules.map(({ module, quiz }) => (
                <li key={module.slug}>
                  <Link href={`/kuis/${module.slug}`} className="flex min-h-16 items-center gap-4 px-5 py-3.5 transition hover:bg-paper">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {module.number}. {module.title}
                      </span>
                      <span className="text-sm text-muted">{module.questions.length} soal</span>
                    </span>
                    <QuizStatus quiz={quiz} />
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function QuizStatus({ quiz }: { quiz: QuizResult | null }) {
  if (!quiz) return <span className="text-sm text-muted">Belum dikerjakan</span>;
  const passed = quiz.percent >= PASSING_PERCENT;
  return (
    <span className="text-right text-sm tabular-nums">
      <b className={passed ? "text-good" : "text-bad"}>{passed ? "Lulus" : "Belum lulus"}</b>
      <span className="block text-muted">Nilai terbaik {quiz.percent}%</span>
    </span>
  );
}
