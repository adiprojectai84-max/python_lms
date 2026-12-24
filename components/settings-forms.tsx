"use client";

import { useActionState } from "react";
import { updateName } from "@/app/(app)/actions";
import { authErrorMessage } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";

type Result = { error?: string; saved?: boolean };

function Status({ state, savedText }: { state: Result; savedText: string }) {
  return (
    <p role="status" className={`mt-3 text-sm font-medium empty:hidden ${state.error ? "text-bad" : "text-good"}`}>
      {state.error ?? (state.saved ? savedText : "")}
    </p>
  );
}

export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<Result, FormData>(updateName, {});
  return (
    <form action={action}>
      <label htmlFor="name" className="label">
        Nama
      </label>
      <div className="flex flex-wrap gap-3">
        <input key={name} id="name" name="name" defaultValue={name} required maxLength={80} autoComplete="name" className="field min-w-48 flex-1" />
        <button disabled={pending} className="btn-primary">
          Simpan nama
        </button>
      </div>
      <Status state={state} savedText="Nama tersimpan." />
    </form>
  );
}

async function changePassword(_: Result, form: FormData): Promise<Result> {
  const { error } = await createClient().auth.updateUser({ password: String(form.get("password")) });
  return error ? { error: authErrorMessage(error) } : { saved: true };
}

export function PasswordForm({ autoFocus }: { autoFocus: boolean }) {
  const [state, action, pending] = useActionState<Result, FormData>(changePassword, {});
  return (
    <form action={action}>
      <label htmlFor="password" className="label">
        Password baru
      </label>
      <div className="flex flex-wrap gap-3">
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" autoFocus={autoFocus} className="field min-w-48 flex-1" />
        <button disabled={pending} className="btn-primary">
          Ganti password
        </button>
      </div>
      <Status state={state} savedText="Password berhasil diganti." />
    </form>
  );
}
