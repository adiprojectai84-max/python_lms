import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Buat akun" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Buat akun</h1>
      <SignUpForm />
    </>
  );
}
