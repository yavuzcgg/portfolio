"use client";

import { useActionState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { saveSkill } from "@/actions/skills";
import type { FormState } from "@/actions/projects";
import {
  AdminField,
  inputClass,
  selectClass,
  SKILL_CATEGORY_LABELS,
} from "./form-controls";
import { SkillCategory } from "@/generated/prisma/enums";

// Prisma enum'undan: yeni kategori eklenince liste kendiliğinden güncellenir
const CATEGORIES = Object.values(SkillCategory);

const initialState: FormState = {};

export function SkillForm({
  skill,
}: {
  skill?: {
    id: string;
    name: string;
    category: string;
    level: number;
    sortOrder: number;
  };
}) {
  const [state, formAction, pending] = useActionState(saveSkill, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-end gap-3 rounded-lg border border-border-token bg-surface-2 p-4"
    >
      {skill ? <input type="hidden" name="id" value={skill.id} /> : null}

      <AdminField id={`name-${skill?.id ?? "new"}`} label="Yetenek" required>
        <input
          id={`name-${skill?.id ?? "new"}`}
          name="name"
          type="text"
          required
          defaultValue={skill?.name}
          className={`${inputClass} w-44`}
        />
      </AdminField>

      <AdminField id={`category-${skill?.id ?? "new"}`} label="Kategori">
        <select
          id={`category-${skill?.id ?? "new"}`}
          name="category"
          defaultValue={skill?.category ?? "BACKEND"}
          className={`${selectClass} w-64`}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {SKILL_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </AdminField>

      <AdminField id={`level-${skill?.id ?? "new"}`} label="Seviye (1-5)">
        <input
          id={`level-${skill?.id ?? "new"}`}
          name="level"
          type="number"
          min={1}
          max={5}
          defaultValue={skill?.level ?? 3}
          className={`${inputClass} w-20`}
        />
      </AdminField>

      <AdminField id={`sortOrder-${skill?.id ?? "new"}`} label="Sıra">
        <input
          id={`sortOrder-${skill?.id ?? "new"}`}
          name="sortOrder"
          type="number"
          min={0}
          defaultValue={skill?.sortOrder ?? 0}
          className={`${inputClass} w-20`}
        />
      </AdminField>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-md bg-btn-primary-bg px-5 text-sm font-medium text-btn-primary-fg transition-transform duration-150 hover:opacity-90 active:translate-y-px disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" strokeWidth={2} /> : null}
        {skill ? "Güncelle" : "Ekle"}
      </button>

      {state.error ? (
        <p className="flex w-full items-center gap-1.5 text-xs text-error" role="alert">
          <CircleAlert className="size-3.5 shrink-0" strokeWidth={2} />
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
