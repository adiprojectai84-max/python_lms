"use client";

import { useRef } from "react";

type Props = { id: string; label: string; button: React.ReactNode; children: React.ReactNode };

// Tombol di header yang membuka panel kecil. Browser yang mengurus Esc dan klik di luar panel.
export function HeaderPanel({ id, label, button, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  return (
    <>
      <button type="button" popoverTarget={id} aria-label={label} className="relative grid size-11 place-items-center rounded-xl text-muted transition hover:bg-slate-100 hover:text-ink">
        {button}
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        onClick={(event) => (event.target as HTMLElement).closest("a") && panel.current?.hidePopover()}
        className="panel card overflow-y-auto p-2 text-sm shadow-lg"
      >
        {children}
      </div>
    </>
  );
}
