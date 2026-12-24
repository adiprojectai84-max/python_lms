"use client";

import { ArrowRight, Check, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { toggleLesson } from "@/app/(app)/actions";

type Props = { lessonId: string; done: boolean; next: { label: string; href: string } };

export function CompleteButton({ lessonId, done, next }: Props) {
  const [shownDone, setShownDone] = useOptimistic(done);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      setShownDone(!shownDone);
      try {
        setError((await toggleLesson(lessonId, !shownDone)).error);
      } catch {
        setError("Belum tersimpan. Periksa koneksimu, lalu coba lagi.");
      }
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {shownDone ? (
          <p className="mr-auto flex items-center gap-2 text-sm font-semibold text-good">
            <CircleCheck aria-hidden className="size-5" /> Materi selesai
            <button type="button" onClick={toggle} disabled={pending} className="min-h-11 px-2 font-medium text-muted underline underline-offset-4 hover:text-ink">
              Batalkan
            </button>
          </p>
        ) : (
          <button type="button" onClick={toggle} disabled={pending} className="btn-primary mr-auto">
            <Check aria-hidden className="size-4" /> Tandai Selesai
          </button>
        )}
        <Link href={next.href} className={shownDone ? "btn-primary" : "btn-quiet"}>
          {next.label} <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Link>
      </div>
      <p role="status" className="mt-3 text-sm text-bad empty:hidden">
        {error}
      </p>
    </div>
  );
}
