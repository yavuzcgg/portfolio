"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { sendContactMessage, type ContactState } from "@/actions/contact";
import { button } from "./ui";

const initialState: ContactState = { status: "idle" };

const VALIDATION_KEYS: Record<string, "name" | "email" | "message"> = {
  min2: "name",
  email: "email",
  min10: "message",
};

export function ContactForm() {
  const t = useTranslations("contact");
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    initialState,
  );
  // Sayfa acilis zamani — sunucu tarafinda spam puanlamasinda kullanilir.
  // Mount sonrasi ref'e yazilir, gonderimde FormData'ya eklenir (JS yoksa
  // alan hic gitmez; sunucu bu durumda hiz kontrolunu atlar).
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const submit = (formData: FormData) => {
    formData.set("ts", String(openedAt.current));
    formAction(formData);
  };

  const [clientErrors, setClientErrors] = useState<
    Partial<Record<"name" | "email" | "message", string>>
  >({});

  // Server hata anahtarlarını çeviriye eşle
  const fieldError = (field: "name" | "email" | "message") => {
    if (clientErrors[field]) return clientErrors[field];
    const raw = state.fieldErrors?.[field];
    if (!raw) return undefined;
    const key = VALIDATION_KEYS[raw] ?? field;
    return t(`validation.${key}`);
  };

  const validateOnBlur = (
    field: "name" | "email" | "message",
    value: string,
  ) => {
    let message: string | undefined;
    if (field === "name" && value.trim().length > 0 && value.trim().length < 2)
      message = t("validation.name");
    if (
      field === "email" &&
      value.length > 0 &&
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
    )
      message = t("validation.email");
    if (field === "message" && value.length > 0 && value.length < 10)
      message = t("validation.message");
    setClientErrors((prev) => ({ ...prev, [field]: message }));
  };

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-md border border-border-token bg-surface-2 p-6 text-text-primary"
      >
        <CircleCheck className="size-6 shrink-0 text-success" strokeWidth={1.75} />
        <p>{t("success")}</p>
      </div>
    );
  }

  return (
    <form action={submit} noValidate className="space-y-5">
      {state.status === "error" && !state.fieldErrors && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-error/40 p-4 text-sm text-error"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          {t("error")}
        </div>
      )}

      {/* Honeypot — görsel olarak gizli, botlar doldurur */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Field
        id="name"
        label={t("name")}
        error={fieldError("name")}
        input={
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            onBlur={(e) => validateOnBlur("name", e.target.value)}
            aria-describedby={fieldError("name") ? "name-error" : undefined}
            className="h-12 w-full rounded-md border border-border-strong bg-surface-2 px-4 text-text-primary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          />
        }
      />

      <Field
        id="email"
        label={t("email")}
        error={fieldError("email")}
        input={
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            onBlur={(e) => validateOnBlur("email", e.target.value)}
            aria-describedby={fieldError("email") ? "email-error" : undefined}
            className="h-12 w-full rounded-md border border-border-strong bg-surface-2 px-4 text-text-primary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          />
        }
      />

      <Field
        id="message"
        label={t("message")}
        error={fieldError("message")}
        input={
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            onBlur={(e) => validateOnBlur("message", e.target.value)}
            aria-describedby={fieldError("message") ? "message-error" : undefined}
            className="min-h-[140px] w-full rounded-md border border-border-strong bg-surface-2 p-4 text-text-primary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          />
        }
      />

      <button
        type="submit"
        disabled={pending}
        className={`${button.primary} w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            {t("sending")}
          </>
        ) : (
          t("send")
        )}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  input,
}: {
  id: string;
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-text-primary"
      >
        {label} <span aria-hidden="true">*</span>
      </label>
      {input}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-[13px] text-error"
        >
          <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      ) : null}
    </div>
  );
}
