import { Circle, CircleCheck, ListChecks } from "lucide-react";
import Link from "next/link";
import { lessonHref } from "@/lib/curriculum";
import type { ModuleProgress, Progress } from "@/lib/progress";

type Props = { item: ModuleProgress; completed: Progress["completed"]; currentId?: string };

// Daftar materi satu modul, diakhiri kuisnya. Dipakai di halaman modul dan di samping materi.
export function LessonList({ item: { module, quiz }, completed, currentId }: Props) {
  const row = "flex min-h-12 items-center gap-3 px-4 py-3 text-sm transition hover:bg-paper";
  return (
    <ul className="divide-y divide-line">
      {module.lessons.map((lesson) => {
        const done = completed.has(lesson.id);
        const Icon = done ? CircleCheck : Circle;
        return (
          <li key={lesson.id}>
            <Link
              href={lessonHref(lesson.id)}
              aria-current={lesson.id === currentId ? "page" : undefined}
              className={`${row} ${lesson.id === currentId ? "bg-brand-soft hover:bg-brand-soft" : ""}`}
            >
              <Icon role="img" aria-label={done ? "Selesai" : "Belum selesai"} className={`size-5 shrink-0 ${done ? "text-brand" : "text-slate-400"}`} />
              <span className="flex-1 font-semibold">{lesson.title}</span>
              <span className="shrink-0 text-xs text-muted">{lesson.minutes} menit</span>
            </Link>
          </li>
        );
      })}
      <li>
        <Link href={`/kuis/${module.slug}`} className={row}>
          <ListChecks aria-hidden className={`size-5 shrink-0 ${quiz ? "text-brand" : "text-slate-400"}`} />
          <span className="flex-1 font-semibold">Latihan &amp; Kuis</span>
          <span className="shrink-0 text-xs text-muted">{quiz ? `Nilai ${quiz.percent}%` : `${module.questions.length} soal`}</span>
        </Link>
      </li>
    </ul>
  );
}
