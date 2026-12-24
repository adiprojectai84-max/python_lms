"use client";

import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { submitQuiz, type QuizFeedback } from "@/app/(app)/actions";

type Props = {
  moduleSlug: string;
  passingPercent: number;
  questions: { text: string; options: string[] }[]; // HTML dari folder content/
  next?: { label: string; href: string };
};

export function Quiz({ moduleSlug, passingPercent, questions, next }: Props) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState<QuizFeedback>();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const top = useRef<HTMLDivElement>(null);
  const answered = Object.keys(answers).length;

  // Setelah dinilai, bawa pembaca ke nilainya di bagian atas.
  useEffect(() => {
    if (feedback) top.current?.focus();
  }, [feedback]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      try {
        const result = await submitQuiz(moduleSlug, questions.map((_, index) => answers[index]));
        setError(result.error);
        setFeedback(result.feedback);
      } catch {
        setError("Jawabanmu belum terkirim. Periksa koneksimu, lalu coba lagi.");
      }
    });
  }

  function restart() {
    setAnswers({});
    setFeedback(undefined);
    top.current?.scrollIntoView();
  }

  const percent = feedback && Math.round((100 * feedback.score) / feedback.total);
  return (
    <form onSubmit={submit} className="space-y-4">
      <div ref={top} tabIndex={-1} className="scroll-mt-24 outline-none">
        {feedback && percent !== undefined && (
          <div className="card flex flex-wrap items-center gap-x-6 gap-y-4 p-6">
            <p className="text-4xl font-bold tracking-tight tabular-nums">{percent}%</p>
            <div className="min-w-48 flex-1">
              <p className="font-bold">{percent >= passingPercent ? "Lulus" : "Belum lulus"}</p>
              <p className="text-sm text-muted">
                {feedback.score} dari {feedback.total} jawaban benar.{" "}
                {percent >= passingPercent ? "Nilai terbaikmu tersimpan." : `Butuh ${passingPercent}% untuk lulus. Baca penjelasannya, lalu coba lagi.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={restart} className="btn-quiet">
                Ulangi kuis
              </button>
              {next && percent >= passingPercent && (
                <Link href={next.href} className="btn-primary">
                  {next.label} <ArrowRight aria-hidden className="size-4 shrink-0" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {questions.map((question, index) => {
        const result = feedback?.answers[index];
        const isRight = result?.correct === answers[index];
        return (
          <fieldset key={index} disabled={Boolean(feedback) || pending} className="card p-5 sm:p-6">
            <legend className="float-left mb-4 w-full font-semibold">
              <span className="mr-1.5 text-muted">{index + 1}.</span>
              <span dangerouslySetInnerHTML={{ __html: question.text }} />
            </legend>
            <div className="clear-both space-y-2">
              {question.options.map((option, choice) => (
                <label
                  key={choice}
                  className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2.5 text-[0.9375rem] transition ${optionStyle(answers[index] === choice, result && result.correct === choice, Boolean(result))}`}
                >
                  <input
                    type="radio"
                    required
                    name={`soal-${index}`}
                    checked={answers[index] === choice}
                    onChange={() => setAnswers({ ...answers, [index]: choice })}
                    className="size-4 shrink-0 accent-brand"
                  />
                  <span dangerouslySetInnerHTML={{ __html: option }} />
                </label>
              ))}
            </div>
            {result && (
              <div className={`mt-4 flex gap-3 rounded-xl p-4 text-sm leading-relaxed ${isRight ? "bg-good-soft" : "bg-bad-soft"}`}>
                {isRight ? <CircleCheck aria-hidden className="size-5 shrink-0 text-good" /> : <CircleX aria-hidden className="size-5 shrink-0 text-bad" />}
                <p>
                  <b>{isRight ? "Benar." : "Belum tepat."}</b> <span dangerouslySetInnerHTML={{ __html: result.explanation }} />
                </p>
              </div>
            )}
          </fieldset>
        );
      })}

      {!feedback && (
        <div className="flex flex-wrap items-center gap-4">
          <button disabled={pending} className="btn-primary">
            {pending ? "Memeriksa…" : "Periksa jawaban"}
          </button>
          <p className="text-sm text-muted tabular-nums">
            {answered} dari {questions.length} soal terjawab
          </p>
        </div>
      )}
      <p role="alert" className="text-sm text-bad empty:hidden">
        {error}
      </p>
    </form>
  );
}

function optionStyle(chosen: boolean, correct: boolean | undefined, graded: boolean) {
  if (graded && correct) return "border-good bg-good-soft";
  if (graded && chosen) return "border-bad bg-bad-soft";
  if (graded) return "border-line text-muted";
  return chosen ? "cursor-pointer border-brand bg-brand-soft" : "cursor-pointer border-line hover:border-slate-400";
}
