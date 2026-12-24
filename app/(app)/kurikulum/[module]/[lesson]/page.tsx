import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { CompleteButton } from "@/components/complete-button";
import { LessonContent } from "@/components/lesson-content";
import { LessonList } from "@/components/lesson-list";
import { getModule, lessonHref } from "@/lib/curriculum";
import { getProgress } from "@/lib/progress";

type Props = PageProps<"/kurikulum/[module]/[lesson]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { module: slug, lesson } = await params;
  return { title: getModule(slug)?.lessons.find((item) => item.slug === lesson)?.title };
}

export default async function LessonPage({ params }: Props) {
  const { module: slug, lesson: lessonSlug } = await params;
  const { modules, completed } = await getProgress();
  const item = modules.find((entry) => entry.module.slug === slug);
  const index = item?.module.lessons.findIndex((entry) => entry.slug === lessonSlug) ?? -1;
  if (!item || index < 0) notFound();

  const { title, number, lessons } = item.module;
  const lesson = lessons[index];
  const previous = lessons[index - 1];
  const following = lessons[index + 1];
  const next = following
    ? { label: `Lanjut: ${following.title}`, href: lessonHref(following.id) }
    : { label: "Lanjut: Latihan & Kuis", href: `/kuis/${slug}` };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <article className="min-w-0">
        <Breadcrumb
          items={[
            { label: "Kurikulum", href: "/kurikulum" },
            { label: `${number}. ${title}`, href: `/kurikulum/${slug}` },
          ]}
        />
        <div className="card p-5 sm:p-8">
          <header className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">{lesson.title}</h1>
            <p className="mt-1.5 text-sm text-muted">
              Materi {index + 1} dari {lessons.length}, sekitar {lesson.minutes} menit
            </p>
          </header>
          <LessonContent tokens={lesson.tokens} />
          <div className="mt-9 border-t border-line pt-6">
            <CompleteButton key={lesson.id} lessonId={lesson.id} done={completed.has(lesson.id)} next={next} />
          </div>
        </div>
        {previous && (
          <Link href={lessonHref(previous.id)} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft aria-hidden className="size-4" /> Kembali ke {previous.title}
          </Link>
        )}
      </article>

      <aside aria-label="Materi dalam modul ini" className="xl:pt-8">
        <div className="card overflow-hidden xl:sticky xl:top-24">
          <p className="border-b border-line px-4 py-3 text-sm font-bold">Isi modul</p>
          <LessonList item={item} completed={completed} currentId={lesson.id} />
        </div>
      </aside>
    </div>
  );
}
