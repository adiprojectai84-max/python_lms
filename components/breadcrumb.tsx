import Link from "next/link";

type Props = { items: { label: string; href: string }[] };

export function Breadcrumb({ items }: Props) {
  return (
    <nav aria-label="Posisi halaman" className="mb-3">
      <ol className="flex flex-wrap gap-x-2 text-sm font-medium text-muted">
        {items.map((item, index) => (
          <li key={item.href} className="flex gap-x-2">
            {index > 0 && <span aria-hidden>/</span>}
            <Link href={item.href} className="hover:text-ink hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
