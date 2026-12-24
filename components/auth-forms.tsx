"use client";

import Link from "next/link";
import { useActionState } from "react";
import { authErrorMessage } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";

type State = { error?: string; sentTo?: string; email?: string };
type Action = (state: State, form: FormData) => Promise<State>;

const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
// Muat ulang penuh, supaya server langsung memakai sesi yang baru.
const openApp = (path: string) => location.assign(path);
const callbackUrl = (next: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action, pending] = useActionState<State, FormData>(async (_, form) => {
    const email = value(form, "email");
    const { error } = await createClient().auth.signInWithPassword({ email, password: String(form.get("password")) });
    if (error) return { error: authErrorMessage(error), email };
    openApp(next);
    return { email };
  }, {});

  return (
    <form action={action} className="space-y-4">
      {notice && <p className="rounded-xl bg-brand-soft p-3.5 text-sm">{notice}</p>}
      <EmailField defaultValue={state.email} />
      <PasswordField label="Password" autoComplete="current-password" />
      <Submit pending={pending} error={state.error}>
        Masuk
      </Submit>
      <p className="flex flex-wrap justify-between gap-2 pt-1 text-sm">
        <TextLink href="/daftar">Buat akun baru</TextLink>
        <TextLink href="/lupa-password">Lupa password?</TextLink>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const signUp: Action = async (_, form) => {
    const email = value(form, "email");
    const { data, error } = await createClient().auth.signUp({
      email,
      password: String(form.get("password")),
      options: { data: { full_name: value(form, "name") }, emailRedirectTo: callbackUrl("/dashboard") },
    });
    if (error) return { error: authErrorMessage(error), email };
    if (!data.session) return { sentTo: email };
    openApp("/dashboard"); // konfirmasi email dimatikan di Supabase
    return { email };
  };
  const [state, action, pending] = useActionState(signUp, {});

  if (state.sentTo) {
    return (
      <Sent email={state.sentTo}>
        Klik tautan di dalamnya untuk mengaktifkan akunmu. Kalau tidak ada email masuk, cek folder spam, atau langsung masuk kalau kamu sudah pernah mendaftar.
      </Sent>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">
          Nama
        </label>
        <input id="name" name="name" required maxLength={80} autoComplete="name" className="field" />
      </div>
      <EmailField defaultValue={state.email} />
      <PasswordField label="Password (minimal 8 karakter)" autoComplete="new-password" minLength={8} />
      <Submit pending={pending} error={state.error}>
        Buat akun
      </Submit>
      <p className="pt-1 text-sm text-muted">
        Sudah punya akun? <TextLink href="/login">Masuk</TextLink>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const sendLink: Action = async (_, form) => {
    const email = value(form, "email");
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: callbackUrl("/pengaturan?ganti=password") });
    return error ? { error: authErrorMessage(error), email } : { sentTo: email };
  };
  const [state, action, pending] = useActionState(sendLink, {});

  if (state.sentTo) return <Sent email={state.sentTo}>Kalau email itu terdaftar, tautan untuk membuat password baru sudah dikirim. Buka di browser yang sama.</Sent>;
  return (
    <form action={action} className="space-y-4">
      <EmailField defaultValue={state.email} />
      <Submit pending={pending} error={state.error}>
        Kirim tautan
      </Submit>
      <p className="pt-1 text-sm">
        <TextLink href="/login">Kembali ke halaman masuk</TextLink>
      </p>
    </form>
  );
}

function EmailField({ defaultValue }: { defaultValue?: string }) {
  return (
    <div>
      <label htmlFor="email" className="label">
        Email
      </label>
      <input key={defaultValue} id="email" name="email" type="email" required autoComplete="email" defaultValue={defaultValue} className="field" />
    </div>
  );
}

function PasswordField({ label, ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor="password" className="label">
        {label}
      </label>
      <input id="password" name="password" type="password" required className="field" {...props} />
    </div>
  );
}

function Submit({ pending, error, children }: { pending: boolean; error?: string; children: React.ReactNode }) {
  return (
    <>
      <p role="alert" className="rounded-xl bg-bad-soft p-3.5 text-sm text-bad empty:hidden">
        {error}
      </p>
      <button disabled={pending} className="btn-primary w-full">
        {pending ? "Tunggu sebentar…" : children}
      </button>
    </>
  );
}

function Sent({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <p className="font-bold">Cek email {email}</p>
      <p className="mt-2 text-sm text-muted">{children}</p>
      <Link href="/login" className="btn-quiet mt-5">
        Ke halaman masuk
      </Link>
    </div>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-brand hover:underline">
      {children}
    </Link>
  );
}
