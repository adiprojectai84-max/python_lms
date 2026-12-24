"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type SearchItem = { title: string; detail: string; href: string };

const LIMIT = 7;

// Semua kata yang diketik harus ada di judul atau keterangannya.
function findItems(items: SearchItem[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items.filter((item) => words.every((word) => `${item.title} ${item.detail}`.toLowerCase().includes(word))).slice(0, LIMIT);
}

export function SearchBox({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = findItems(items, query);
  const showList = open && query.trim() !== "";

  function choose(item: SearchItem) {
    setQuery("");
    setOpen(false);
    router.push(item.href);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") return setOpen(false);
    if (!showList || !results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(results[active]);
    }
  }

  return (
    <div className="relative w-full max-w-md">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        role="combobox"
        aria-label="Cari modul atau materi"
        aria-expanded={showList}
        aria-controls="hasil-cari"
        aria-activedescendant={showList && results.length ? `hasil-${active}` : undefined}
        placeholder="Cari modul"
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="field pl-10"
      />
      <ul
        id="hasil-cari"
        role="listbox"
        aria-label="Hasil pencarian"
        hidden={!showList}
        className="card absolute inset-x-0 top-full z-30 mt-2 max-h-[60dvh] overflow-y-auto p-1.5 shadow-lg"
      >
        {results.map((item, index) => (
          <li
            key={item.href}
            id={`hasil-${index}`}
            role="option"
            aria-selected={index === active}
            // onMouseDown, supaya berjalan sebelum kolom pencarian kehilangan fokus.
            onMouseDown={(event) => {
              event.preventDefault();
              choose(item);
            }}
            onMouseEnter={() => setActive(index)}
            className={`cursor-pointer rounded-lg px-3 py-2.5 text-sm ${index === active ? "bg-brand-soft" : ""}`}
          >
            <span className="block font-semibold">{item.title}</span>
            <span className="text-xs text-muted">{item.detail}</span>
          </li>
        ))}
        {!results.length && <li className="px-3 py-2.5 text-sm text-muted">Tidak ada yang cocok dengan “{query.trim()}”.</li>}
      </ul>
    </div>
  );
}
