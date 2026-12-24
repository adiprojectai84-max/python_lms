import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Lupa password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold tracking-tight">Lupa password</h1>
      <p className="mb-6 text-sm text-muted">Kami kirim tautan untuk membuat password baru.</p>
      <ForgotPasswordForm />
    </>
  );
}
