import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { requireUser } from "@/lib/auth";
import { getModules, LEVELS, lessonHref } from "@/lib/curriculum";
import { getNotices, getProgress } from "@/lib/progress";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const [user, progress] = await Promise.all([requireUser(), getProgress()]);
  const searchItems = getModules().flatMap((item) => [
    { title: item.title, detail: `Modul ${item.number}, ${LEVELS[item.level - 1].title}`, href: `/kurikulum/${item.slug}` },
    ...item.lessons.map((lesson) => ({ title: lesson.title, detail: `Materi di ${item.title}`, href: lessonHref(lesson.id) })),
  ]);
  const menu = <Sidebar isAdmin={user.isAdmin} percent={progress.overall.percent} />;

  return (
    <>
      <a href="#isi" className="btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">
        Langsung ke isi
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white lg:block">{menu}</aside>
      <div className="lg:pl-64">
        <Header user={user} notices={getNotices(progress)} searchItems={searchItems} menu={menu} />
        <main id="isi" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </>
  );
}
