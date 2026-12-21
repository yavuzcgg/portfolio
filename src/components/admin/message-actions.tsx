"use client";

import { useTransition } from "react";
import { Loader2, MailOpen, Mail, ShieldCheck, Trash2 } from "lucide-react";
import {
  deleteAllSpam,
  markMessageNotSpam,
  markMessageRead,
} from "@/actions/messages";

const iconBtn =
  "flex size-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-text-primary disabled:opacity-50";

export function ToggleReadButton({ id, read }: { id: string; read: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => markMessageRead(id, !read))}
      aria-label={read ? "Okunmadı işaretle" : "Okundu işaretle"}
      className={iconBtn}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
      ) : read ? (
        <Mail className="size-4" strokeWidth={1.75} />
      ) : (
        <MailOpen className="size-4" strokeWidth={1.75} />
      )}
    </button>
  );
}

/** Spam kutusundaki mesajı gelen kutusuna geri taşır */
export function NotSpamButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => markMessageNotSpam(id))}
      aria-label="Spam değil — gelen kutusuna taşı"
      title="Spam değil"
      className={`${iconBtn} hover:text-success`}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
      ) : (
        <ShieldCheck className="size-4" strokeWidth={1.75} />
      )}
    </button>
  );
}

export function EmptySpamButton({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending || count === 0}
      onClick={() => {
        if (window.confirm(`${count} spam mesajı kalıcı olarak silinsin mi?`)) {
          startTransition(async () => deleteAllSpam());
        }
      }}
      className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border-token px-3 text-sm text-text-secondary transition-colors duration-150 hover:border-error/50 hover:text-error disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
      ) : (
        <Trash2 className="size-4" strokeWidth={1.75} />
      )}
      Spam&apos;i boşalt
    </button>
  );
}
