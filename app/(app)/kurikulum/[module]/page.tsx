import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { LessonList } from "@/components/lesson-list";
import { PageTitle } from "@/components/page-title";
import { ProgressBar } from "@/components/progress-bar";
import { getModule, LEVELS } from "@/lib/curriculum";
import { formatMinutes } from "@/lib/format";
import { getProgress } from "@/lib/progress";

type Props = PageProps<"/kurikulum/[module]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getModule((await params).module)?.title };
}

export default async function ModulePage({ params }: Props) {
  const { module: slug } = await params;
  const { modules, completed } = await getProgress();
  const item = modules.find((entry) => entry.module.slug === slug);
  if (!item) notFound();

  const { title, summary, number, level, minutes } = item.module;
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumb
        items={[
          { label: "Kurikulum", href: "/kurikulum" },
          { label: `Level ${level}: ${LEVELS[level - 1].title}`, href: `/kurikulum#level-${level}` },
        ]}
      />
      <PageTitle title={`${number}. ${title}`}>{summary}</PageTitle>
      <p className="mb-2 flex justify-between text-sm text-muted tabular-nums">
        <span>
          {item.done} dari {item.total} materi selesai, sekitar {formatMinutes(minutes)}
        </span>
        <b className="text-ink">{item.percent}%</b>
      </p>
      <ProgressBar percent={item.percent} label={`Progres ${title}`} />
      <div className="card mt-6 overflow-hidden">
        <LessonList item={item} completed={completed} />
      </div>
    </div>
  );
}
