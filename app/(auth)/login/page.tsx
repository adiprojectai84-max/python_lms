import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { safePath } from "@/lib/format";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, tautan } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Masuk</h1>
      <LoginForm
        next={safePath(typeof next === "string" ? next : null)}
        notice={
          tautan === "gagal"
            ? "Tautan itu sudah dipakai, kedaluwarsa, atau dibuka di browser lain. Kalau kamu baru mendaftar, coba langsung masuk."
            : undefined
        }
      />
    </>
  );
}
