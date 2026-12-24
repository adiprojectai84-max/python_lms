import "server-only";
import { cache } from "react";
import { requireUser } from "@/lib/auth";
import { getModules, LEVELS, lessonHref, type Lesson, type Module } from "@/lib/curriculum";
import { createClient } from "@/lib/supabase/server";

export const PASSING_PERCENT = 70;

export type QuizResult = { percent: number; attempts: number };
export type Tally = { done: number; total: number; percent: number };
export type ModuleProgress = Tally & { module: Module; quiz: QuizResult | null };

// Dibulatkan ke bawah supaya 100% hanya muncul kalau benar-benar selesai.
function tally(lessons: Lesson[], completed: Map<string, string>): Tally {
  const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
  return { done, total: lessons.length, percent: Math.floor((100 * done) / Math.max(1, lessons.length)) };
}

// Semua angka progres milik pengguna yang sedang login.
export const getProgress = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();
  const [lessonRows, quizRows] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", user.id),
    supabase.from("quiz_results").select("module_id, score, total, attempts").eq("user_id", user.id),
  ]);
  const error = lessonRows.error ?? quizRows.error;
  if (error) throw new Error(`Gagal membaca progres: ${error.message}`);

  const completed = new Map(lessonRows.data!.map((row) => [row.lesson_id as string, row.completed_at as string]));
  const quizzes = new Map(
    quizRows.data!.map((row) => [
      row.module_id as string,
      { percent: Math.round((100 * row.score) / row.total), attempts: row.attempts as number },
    ]),
  );

  const curriculum = getModules();
  const lessons = curriculum.flatMap((module) => module.lessons);
  const modules: ModuleProgress[] = curriculum.map((module) => ({
    module,
    quiz: quizzes.get(module.slug) ?? null,
    ...tally(module.lessons, completed),
  }));
  const levels = LEVELS.map((level) => {
    const inLevel = modules.filter((item) => item.module.level === level.number);
    return { ...level, modules: inLevel, ...tally(inLevel.flatMap((item) => item.module.lessons), completed) };
  });
  const minutes = (items: Lesson[]) => items.reduce((sum, lesson) => sum + lesson.minutes, 0);
  const nextLesson = lessons.find((lesson) => !completed.has(lesson.id)) ?? null;

  return {
    completed,
    modules,
    levels,
    nextLesson,
    overall: tally(lessons, completed),
    modulesDone: modules.filter((item) => item.done === item.total).length,
    minutesDone: minutes(lessons.filter((lesson) => completed.has(lesson.id))),
    minutesLeft: minutes(lessons.filter((lesson) => !completed.has(lesson.id))),
  };
});

export type Progress = Awaited<ReturnType<typeof getProgress>>;
export type Notice = { title: string; detail: string; href: string };

// Notifikasi di header: hal yang bisa dikerjakan sekarang, disusun dari progres.
export function getNotices({ modules, nextLesson }: Progress): Notice[] {
  const notices: Notice[] = [];
  for (const { module, quiz, done, total } of modules) {
    const href = `/kuis/${module.slug}`;
    if (done === total && !quiz) {
      notices.push({ title: `Kuis ${module.title} siap dikerjakan`, detail: "Semua materinya sudah kamu selesaikan.", href });
    } else if (quiz && quiz.percent < PASSING_PERCENT) {
      notices.push({ title: `Coba lagi kuis ${module.title}`, detail: `Nilai terbaikmu ${quiz.percent}%, batas lulusnya ${PASSING_PERCENT}%.`, href });
    }
  }
  if (nextLesson) {
    notices.push({ title: `Materi berikutnya: ${nextLesson.title}`, detail: `Sekitar ${nextLesson.minutes} menit.`, href: lessonHref(nextLesson.id) });
  }
  return notices;
}
