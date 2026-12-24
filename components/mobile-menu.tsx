"use client";

import { Menu, X } from "lucide-react";
import { useRef } from "react";

export function MobileMenu({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Tutup saat tautan di dalamnya dipilih, atau saat bagian gelap di luar menu diklik.
  function handleClick(event: React.MouseEvent<HTMLDialogElement>) {
    const target = event.target as HTMLElement;
    if (target === dialog.current || target.closest("a")) dialog.current?.close();
  }

  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Buka menu" onClick={() => dialog.current?.showModal()} className="btn-quiet w-11 px-0">
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClick={handleClick}
        className="drawer m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-white shadow-xl"
      >
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => dialog.current?.close()}
          className="absolute top-4 right-3 grid size-11 place-items-center rounded-xl text-muted hover:bg-paper"
        >
          <X aria-hidden className="size-5" />
        </button>
        {children}
      </dialog>
    </div>
  );
}
