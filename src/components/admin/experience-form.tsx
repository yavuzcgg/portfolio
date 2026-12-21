"use client";

import { useActionState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { saveExperience } from "@/actions/experience";
import type { FormState } from "@/actions/projects";
import { BilingualTabs } from "./bilingual-tabs";
import { AdminField, inputClass, textareaClass } from "./form-controls";

const initialState: FormState = {};

export type ExperienceFormData = {
  id: string;
  company: string;
  roleTr: string;
  roleEn: string;
  descriptionTr: string;
  descriptionEn: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  sortOrder: number;
};

function toDateInput(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export function ExperienceForm({ item }: { item?: ExperienceFormData }) {
  const [state, formAction, pending] = useActionState(
    saveExperience,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="max-w-3xl space-y-4 rounded-lg border border-border-token bg-surface-2 p-5"
    >
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

      {state.error ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-error/40 p-3 text-sm text-error"
        >
          <CircleAlert className="size-4 shrink-0" strokeWidth={2} />
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField id="company" label="Şirket" required>
          <input
            id="company"
            name="company"
            type="text"
            required
            defaultValue={item?.company}
            className={inputClass}
          />
        </AdminField>
        <AdminField id="location" label="Konum">
          <input
            id="location"
            name="location"
            type="text"
            defaultValue={item?.location ?? ""}
            className={inputClass}
          />
        </AdminField>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminField id="startDate" label="Başlangıç" required>
          <input
            id="startDate"
            name="startDate"
            type="date"
            required
            defaultValue={toDateInput(item?.startDate ?? null)}
            className={inputClass}
          />
        </AdminField>
        <AdminField id="endDate" label="Bitiş" hint="Boş = devam ediyor">
          <input
            id="endDate"
            name="endDate"
            type="date"
            aria-describedby="endDate-hint"
            defaultValue={toDateInput(item?.endDate ?? null)}
            className={inputClass}
          />
        </AdminField>
        <AdminField id="exp-sortOrder" label="Sıra">
          <input
            id="exp-sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={item?.sortOrder ?? 0}
            className={inputClass}
          />
        </AdminField>
      </div>

      <BilingualTabs
        tr={
          <>
            <AdminField id="roleTr" label="Rol (TR)" required>
              <input
                id="roleTr"
                name="roleTr"
                type="text"
                required
                defaultValue={item?.roleTr}
                className={inputClass}
              />
            </AdminField>
            <AdminField id="descriptionTr" label="Açıklama (TR)" required>
              <textarea
                id="descriptionTr"
                name="descriptionTr"
                required
                rows={4}
                defaultValue={item?.descriptionTr}
                className={textareaClass}
              />
            </AdminField>
          </>
        }
        en={
          <>
            <AdminField id="roleEn" label="Rol (EN)" required>
              <input
                id="roleEn"
                name="roleEn"
                type="text"
                required
                defaultValue={item?.roleEn}
                className={inputClass}
              />
            </AdminField>
            <AdminField id="descriptionEn" label="Açıklama (EN)" required>
              <textarea
                id="descriptionEn"
                name="descriptionEn"
                required
                rows={4}
                defaultValue={item?.descriptionEn}
                className={textareaClass}
              />
            </AdminField>
          </>
        }
      />

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-md bg-btn-primary-bg px-6 text-sm font-medium text-btn-primary-fg transition-transform duration-150 hover:opacity-90 active:translate-y-px disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" strokeWidth={2} /> : null}
        {item ? "Güncelle" : "Ekle"}
      </button>
    </form>
  );
}
