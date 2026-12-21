"use client";

import { useActionState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { createProject, updateProject, type FormState } from "@/actions/projects";
import { BilingualTabs } from "./bilingual-tabs";
import { ImageUpload } from "./image-upload";
import {
  AdminField,
  CATEGORY_LABELS,
  formActionsBar,
  inputClass,
  primaryButtonClass,
  SeedNotice,
  selectClass,
  textareaClass,
} from "./form-controls";

const CATEGORIES = ["WEB", "MOBILE", "DESKTOP", "SERVICE", "API", "ACADEMIC"] as const;

const KINDS = [
  ["WORK", "İş projesi"],
  ["PERSONAL", "Yan proje (kişisel)"],
] as const;

const STATUSES = [
  ["SHIPPED", "Yayında"],
  ["IN_PROGRESS", "Geliştiriliyor"],
] as const;

export type ProjectFormData = {
  id?: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  descriptionTr: string;
  descriptionEn: string;
  highlightTr: string | null;
  highlightEn: string | null;
  coverImageUrl: string | null;
  techStack: string[];
  category: string;
  kind: string;
  status: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  githubUrl: string | null;
  liveUrl: string | null;
};

const initialState: FormState = {};

export function ProjectForm({ project }: { project?: ProjectFormData }) {
  const action = project?.id
    ? updateProject.bind(null, project.id)
    : createProject;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="max-w-3xl space-y-6">
      {state.error ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-error/40 p-3 text-sm text-error"
        >
          <CircleAlert className="size-4 shrink-0" strokeWidth={2} />
          {state.error}
        </p>
      ) : null}

      {project?.id ? (
        <SeedNotice>
          Projelerin metinleri kodda (<code className="font-mono text-xs">prisma/seed.ts</code>) da
          tutuluyor ve her deploy&apos;da oradan yeniden yazılıyor. Burada yaptığın
          değişiklik kalıcı olsun istiyorsan seed&apos;e de işlenmesi gerekiyor.
        </SeedNotice>
      ) : null}

      {/* Dil bağımsız alanlar */}
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField id="slug" label="Slug" required hint="küçük-harf-ve-tire">
          <input
            id="slug"
            name="slug"
            type="text"
            required
            aria-describedby="slug-hint"
            defaultValue={project?.slug}
            className={inputClass}
          />
        </AdminField>
        <AdminField id="category" label="Kategori" required>
          <select
            id="category"
            name="category"
            defaultValue={project?.category ?? "WEB"}
            className={selectClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField
          id="kind"
          label="Tür"
          required
          hint="Yan projeler ana sayfada ayrı bölümde listelenir"
        >
          <select
            id="kind"
            name="kind"
            aria-describedby="kind-hint"
            defaultValue={project?.kind ?? "WORK"}
            className={selectClass}
          >
            {KINDS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="status" label="Durum" required>
          <select
            id="status"
            name="status"
            defaultValue={project?.status ?? "SHIPPED"}
            className={selectClass}
          >
            {STATUSES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </AdminField>
      </div>

      <AdminField
        id="techStack"
        label="Teknolojiler"
        hint="Virgülle ayır: .NET 8, EF Core, SignalR"
      >
        <input
          id="techStack"
          name="techStack"
          type="text"
          aria-describedby="techStack-hint"
          defaultValue={project?.techStack.join(", ")}
          className={inputClass}
        />
      </AdminField>

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField id="githubUrl" label="GitHub URL">
          <input
            id="githubUrl"
            name="githubUrl"
            type="text"
            defaultValue={project?.githubUrl ?? ""}
            className={inputClass}
          />
        </AdminField>
        <AdminField id="liveUrl" label="Canlı URL">
          <input
            id="liveUrl"
            name="liveUrl"
            type="text"
            defaultValue={project?.liveUrl ?? ""}
            className={inputClass}
          />
        </AdminField>
      </div>

      <AdminField id="coverImageUrl" label="Kapak Görseli">
        <ImageUpload defaultValue={project?.coverImageUrl ?? ""} />
      </AdminField>

      <div className="flex flex-wrap items-center gap-6">
        <AdminField id="sortOrder" label="Sıra">
          <input
            id="sortOrder"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={project?.sortOrder ?? 0}
            className={`${inputClass} w-24`}
          />
        </AdminField>
        <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm text-text-primary">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={project?.featured}
            className="size-4 accent-(--grad-via)"
          />
          Öne çıkan
        </label>
        <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm text-text-primary">
          <input
            type="checkbox"
            name="published"
            defaultChecked={project?.published ?? true}
            className="size-4 accent-(--grad-via)"
          />
          Yayında
        </label>
      </div>

      {/* Çevrilebilir alanlar — TR/EN sekmeli */}
      <BilingualTabs
        tr={
          <>
            <AdminField id="titleTr" label="Başlık (TR)" required>
              <input
                id="titleTr"
                name="titleTr"
                type="text"
                required
                defaultValue={project?.titleTr}
                className={inputClass}
              />
            </AdminField>
            <AdminField id="summaryTr" label="Özet (TR)" required>
              <textarea
                id="summaryTr"
                name="summaryTr"
                required
                rows={3}
                defaultValue={project?.summaryTr}
                className={textareaClass}
              />
            </AdminField>
            <AdminField
              id="descriptionTr"
              label="Açıklama (TR, Markdown)"
              required
              hint="## Problem / ## Çözüm / ## Öne Çıkanlar yapısı önerilir"
            >
              <textarea
                id="descriptionTr"
                name="descriptionTr"
                required
                rows={12}
                aria-describedby="descriptionTr-hint"
                defaultValue={project?.descriptionTr}
                className={`${textareaClass} font-mono text-[13px]`}
              />
            </AdminField>
            <AdminField id="highlightTr" label="Kısa not (TR)" hint="Örnek: .NET 8 · çok-kiracılı · ERP entegre">
              <input
                id="highlightTr"
                name="highlightTr"
                type="text"
                aria-describedby="highlightTr-hint"
                defaultValue={project?.highlightTr ?? ""}
                className={inputClass}
              />
            </AdminField>
          </>
        }
        en={
          <>
            <AdminField id="titleEn" label="Başlık (EN)" required>
              <input
                id="titleEn"
                name="titleEn"
                type="text"
                required
                defaultValue={project?.titleEn}
                className={inputClass}
              />
            </AdminField>
            <AdminField id="summaryEn" label="Özet (EN)" required>
              <textarea
                id="summaryEn"
                name="summaryEn"
                required
                rows={3}
                defaultValue={project?.summaryEn}
                className={textareaClass}
              />
            </AdminField>
            <AdminField
              id="descriptionEn"
              label="Açıklama (EN, Markdown)"
              required
            >
              <textarea
                id="descriptionEn"
                name="descriptionEn"
                required
                rows={12}
                defaultValue={project?.descriptionEn}
                className={`${textareaClass} font-mono text-[13px]`}
              />
            </AdminField>
            <AdminField id="highlightEn" label="Kısa not (EN)">
              <input
                id="highlightEn"
                name="highlightEn"
                type="text"
                defaultValue={project?.highlightEn ?? ""}
                className={inputClass}
              />
            </AdminField>
          </>
        }
      />

      <div className={formActionsBar}>
        <button
          type="submit"
          disabled={pending}
          className={primaryButtonClass}
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              Kaydediliyor…
            </>
          ) : (
            "Kaydet"
          )}
        </button>
      </div>
    </form>
  );
}
