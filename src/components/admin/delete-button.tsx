"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";

export function DeleteButton({
  action,
  confirmText,
  label = "Sil",
}: {
  action: () => Promise<void>;
  confirmText: string;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm(confirmText)) {
          startTransition(async () => {
            await action();
          });
        }
      }}
      aria-label={label}
      className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-error disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
      ) : (
        <Trash2 className="size-4" strokeWidth={1.75} />
      )}
    </button>
  );
}
