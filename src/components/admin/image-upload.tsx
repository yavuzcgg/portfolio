"use client";

import { useRef, useState, useTransition } from "react";
import { CircleAlert, Loader2, Upload } from "lucide-react";
import { uploadImage } from "@/actions/upload";
import { inputClass } from "./form-controls";

/** URL alanı + opsiyonel Blob yükleme. Token yoksa URL elle girilir.
 *  Dış formun içinde kullanılır — bu yüzden kendi <form>'u YOK;
 *  server action doğrudan transition içinde çağrılır. */
export function ImageUpload({ defaultValue }: { defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const result = await uploadImage({}, fd);
      if (result.url) {
        setUrl(result.url);
        setError(undefined);
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <div className="space-y-2">
      <input
        type="text"
        name="coverImageUrl"
        id="coverImageUrl"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://… (veya aşağıdan yükle)"
        className={inputClass}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={handleFile}
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => fileRef.current?.click()}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border-strong px-3 text-sm text-text-secondary transition-colors duration-150 hover:text-text-primary disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" strokeWidth={2} />
        ) : (
          <Upload className="size-4" strokeWidth={1.75} />
        )}
        Görsel Yükle
      </button>
      {error ? (
        <p className="flex items-center gap-1.5 text-xs text-error" role="alert">
          <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      ) : null}
    </div>
  );
}
