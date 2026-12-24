import Image from "next/image";
import Link from "next/link";
import icon from "@/app/icon.svg";

export function Logo({ href = "/dashboard" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <Image src={icon} alt="" width={36} height={36} unoptimized />
      <span className="text-[0.9375rem] leading-tight font-bold">
        Belajar Python
        <span className="block text-xs font-medium text-muted">for Data Science</span>
      </span>
    </Link>
  );
}
