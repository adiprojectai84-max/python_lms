import { Bell, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/(app)/actions";
import { HeaderPanel } from "@/components/header-panel";
import { MobileMenu } from "@/components/mobile-menu";
import { SearchBox, type SearchItem } from "@/components/search-box";
import type { User } from "@/lib/auth";
import type { Notice } from "@/lib/progress";

type Props = { user: User; notices: Notice[]; searchItems: SearchItem[]; menu: React.ReactNode };

export function Header({ user, notices, searchItems, menu }: Props) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-white px-4 sm:gap-3 sm:px-6 lg:px-8">
      <MobileMenu>{menu}</MobileMenu>
      <SearchBox items={searchItems} />

      <div className="ml-auto flex items-center gap-1">
        <HeaderPanel
          id="panel-notifikasi"
          label={`Notifikasi, ${notices.length} baru`}
          button={
            <>
              <Bell aria-hidden className="size-5" />
              {notices.length > 0 && (
                <span className="absolute top-1 right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand px-1 text-[0.6875rem] font-bold text-white">
                  {notices.length}
                </span>
              )}
            </>
          }
        >
          <p className="px-3 py-2 font-bold">Notifikasi</p>
          {notices.map((notice) => (
            <Link key={notice.href} href={notice.href} className="block rounded-lg px-3 py-2.5 hover:bg-paper">
              <span className="block font-semibold">{notice.title}</span>
              <span className="text-muted">{notice.detail}</span>
            </Link>
          ))}
          {!notices.length && <p className="px-3 pb-3 text-muted">Tidak ada yang perlu dikerjakan. Semua materi dan kuis sudah beres.</p>}
        </HeaderPanel>

        <HeaderPanel
          id="panel-profil"
          label="Profil"
          button={<span className="grid size-9 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark uppercase">{user.name.charAt(0)}</span>}
        >
          <div className="border-b border-line px-3 pt-2 pb-3">
            <p className="font-bold break-words">{user.name}</p>
            <p className="break-all text-muted">{user.email}</p>
            <p className="mt-1 text-xs font-semibold text-brand-dark">{user.isAdmin ? "Admin" : "Siswa"}</p>
          </div>
          <Link href="/pengaturan" className="mt-1 flex min-h-11 items-center gap-2.5 rounded-lg px-3 font-semibold hover:bg-paper">
            <Settings aria-hidden className="size-4 text-muted" /> Pengaturan
          </Link>
          <form action={signOut}>
            <button className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 font-semibold hover:bg-paper">
              <LogOut aria-hidden className="size-4 text-muted" /> Keluar
            </button>
          </form>
        </HeaderPanel>
      </div>
    </header>
  );
}
