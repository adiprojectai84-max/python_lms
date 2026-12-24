type Props = { title: string; children?: React.ReactNode };

export function PageTitle({ title, children }: Props) {
  return (
    <header className="mb-7">
      <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">{title}</h1>
      {children && <p className="mt-1.5 max-w-2xl text-muted">{children}</p>}
    </header>
  );
}
