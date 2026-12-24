"use client";

import { BookOpen, ChartLine, LayoutDashboard, ListChecks, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/kurikulum", label: "Kurikulum", icon: BookOpen },
  { href: "/kuis", label: "Latihan & Kuis", icon: ListChecks },
  { href: "/progress", label: "Progress Belajar", icon: ChartLine },
  { href: "/log-akses", label: "Log Akses", icon: ShieldCheck, adminOnly: true },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

export function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {LINKS.filter((link) => isAdmin || !link.adminOnly).map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                active ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
