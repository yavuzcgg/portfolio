"use client";

import { useActionState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { login, type LoginState } from "@/actions/auth";
import { BrandMark } from "@/components/site/brand-mark";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="flex items-center justify-center gap-3 font-heading text-2xl font-bold text-text-primary">
          <BrandMark className="size-7" />
          Admin
        </h1>

        <form action={formAction} className="mt-8 space-y-4">
          {state.error ? (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-error/40 p-3 text-sm text-error"
            >
              <CircleAlert className="size-4 shrink-0" strokeWidth={2} />
              {state.error}
            </p>
          ) : null}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-text-primary"
            >
              E-posta
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-12 w-full rounded-md border border-border-strong bg-surface-2 px-4 text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-text-primary"
            >
              Parola
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="h-12 w-full rounded-md border border-border-strong bg-surface-2 px-4 text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-btn-primary-bg font-medium text-btn-primary-fg transition-transform duration-150 hover:opacity-90 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
                Giriş yapılıyor…
              </>
            ) : (
              "Giriş Yap"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
