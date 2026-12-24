import { LogOut } from "lucide-react";
import { signOut } from "@/app/(app)/actions";
import { Logo } from "@/components/logo";
import { NavLinks } from "@/components/nav-links";
import { ProgressBar } from "@/components/progress-bar";

type Props = { isAdmin: boolean; percent: number };

// Isi sidebar. Dipakai di desktop dan di menu geser pada layar kecil.
export function Sidebar({ isAdmin, percent }: Props) {
  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto p-5">
      <Logo />
      <nav aria-label="Menu utama" className="flex-1">
        <NavLinks isAdmin={isAdmin} />
        <form action={signOut} className="mt-1">
          <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted transition hover:bg-paper hover:text-ink">
            <LogOut aria-hidden className="size-5" />
            Keluar
          </button>
        </form>
      </nav>
      <div>
        <p className="mb-2 flex justify-between text-xs font-semibold text-muted">
          Progres keseluruhan <span className="text-ink tabular-nums">{percent}%</span>
        </p>
        <ProgressBar percent={percent} label="Progres keseluruhan" />
      </div>
    </div>
  );
}
