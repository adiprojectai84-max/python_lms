"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getModule, getModules } from "@/lib/curriculum";
import { createClient } from "@/lib/supabase/server";

// Server Action bisa dipanggil langsung lewat internet, jadi setiap fungsi memeriksa pengguna dan isinya.

const SAVE_FAILED = "Belum tersimpan. Periksa koneksimu, lalu coba lagi.";

export async function toggleLesson(lessonId: string, done: boolean): Promise<{ error?: string }> {
  const user = await requireUser();
  const exists = getModules().some((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  if (!exists) return { error: "Materi tidak ditemukan." };

  const progress = (await createClient()).from("lesson_progress");
  const { error } = done
    ? await progress.upsert({ user_id: user.id, lesson_id: lessonId }, { ignoreDuplicates: true })
    : await progress.delete().match({ user_id: user.id, lesson_id: lessonId });
  if (error) return { error: SAVE_FAILED };

  revalidatePath("/", "layout");
  return {};
}

export type QuizFeedback = {
  score: number;
  total: number;
  answers: { correct: number; explanation: string }[];
};

// Dinilai di server supaya kunci jawaban tidak ikut terkirim bersama soalnya.
export async function submitQuiz(moduleSlug: string, answers: number[]): Promise<{ error?: string; feedback?: QuizFeedback }> {
  const user = await requireUser();
  const questions = getModule(moduleSlug)?.questions;
  if (!questions || !Array.isArray(answers) || answers.length !== questions.length) return { error: "Jawaban belum lengkap." };

  const score = questions.filter((question, index) => question.answer === answers[index]).length;
  const results = (await createClient()).from("quiz_results");
  const previous = await results.select("score, total, attempts").match({ user_id: user.id, module_id: moduleSlug }).maybeSingle();
  if (previous.error) return { error: SAVE_FAILED };

  // Nilai lama hanya dibandingkan kalau jumlah soalnya masih sama.
  const best = previous.data?.total === questions.length ? previous.data.score : 0;
  const { error } = await results.upsert({
    user_id: user.id,
    module_id: moduleSlug,
    score: Math.max(score, best),
    total: questions.length,
    attempts: (previous.data?.attempts ?? 0) + 1,
    updated_at: new Date().toISOString(),
  });
  if (error) return { error: SAVE_FAILED };

  revalidatePath("/", "layout");
  return {
    feedback: {
      score,
      total: questions.length,
      answers: questions.map(({ answer, explanation }) => ({ correct: answer, explanation })),
    },
  };
}

export async function updateName(_: unknown, form: FormData): Promise<{ error?: string; saved?: boolean }> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 80) return { error: "Isi nama dengan 1 sampai 80 karakter." };

  const { error } = await (await createClient()).from("profiles").update({ full_name: name }).eq("id", user.id);
  if (error) return { error: SAVE_FAILED };

  revalidatePath("/", "layout");
  return { saved: true };
}

export async function signOut() {
  await (await createClient()).auth.signOut({ scope: "local" });
  redirect("/login");
}
