import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LessonContent } from "@/components/lesson-content";
import { PageTitle } from "@/components/page-title";
import { Quiz } from "@/components/quiz";
import { getModule } from "@/lib/curriculum";
import { getProgress, PASSING_PERCENT } from "@/lib/progress";

type Props = PageProps<"/kuis/[module]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = getModule((await params).module);
  return { title: found && `Latihan & Kuis ${found.title}` };
}

export default async function QuizPage({ params }: Props) {
  const { module: slug } = await params;
  const { modules } = await getProgress();
  const index = modules.findIndex((entry) => entry.module.slug === slug);
  if (index < 0) notFound();

  const { module: current, quiz } = modules[index];
  const following = modules[index + 1]?.module;
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb
        items={[
          { label: "Latihan & Kuis", href: "/kuis" },
          { label: `${current.number}. ${current.title}`, href: `/kurikulum/${slug}` },
        ]}
      />
      <PageTitle title={`Latihan & Kuis ${current.title}`}>
        {quiz ? `Nilai terbaikmu ${quiz.percent}% dari ${quiz.attempts} kali percobaan.` : "Coba latihannya sendiri dulu sebelum membuka solusi, lalu uji pemahamanmu."}
      </PageTitle>

      <section className="card p-5 sm:p-8">
        <h2 className="mb-3 text-lg font-bold">Latihan</h2>
        <LessonContent tokens={current.practice.task} />
        <details className="group mt-6">
          <summary className="btn-quiet cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <ChevronRight aria-hidden className="size-4 transition group-open:rotate-90" />
            <span className="group-open:hidden">Lihat solusi</span>
            <span className="hidden group-open:inline">Tutup solusi</span>
          </summary>
          <div className="mt-5">
            <LessonContent tokens={current.practice.solution} />
          </div>
        </details>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold">Kuis</h2>
        <Quiz
          moduleSlug={slug}
          passingPercent={PASSING_PERCENT}
          questions={current.questions.map(({ text, options }) => ({ text, options }))}
          next={following && { label: `Lanjut: ${following.title}`, href: `/kurikulum/${following.slug}` }}
        />
      </section>
    </div>
  );
}
