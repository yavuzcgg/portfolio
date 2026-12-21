"use client";

import { useActionState } from "react";
import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { saveSettings } from "@/actions/settings";
import { BilingualTabs } from "./bilingual-tabs";
import {
  AdminField,
  formActionsBar,
  inputClass,
  primaryButtonClass,
  SeedNotice,
  textareaClass,
} from "./form-controls";

export type SettingsFormData = {
  heroTitleTr: string;
  heroTitleEn: string;
  heroSubtitleTr: string;
  heroSubtitleEn: string;
  taglineTr: string | null;
  taglineEn: string | null;
  aboutTr: string;
  aboutEn: string;
  metaDescTr: string | null;
  metaDescEn: string | null;
  statsYears: number;
  statsProjects: number;
  statsUsers: number;
  email: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  cvUrl: string | null;
};

export function SettingsForm({ settings }: { settings: SettingsFormData }) {
  const [state, formAction, pending] = useActionState(saveSettings, {});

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
      {state.saved ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/40 p-3 text-sm text-success"
        >
          <CircleCheck className="size-4 shrink-0" strokeWidth={2} />
          Ayarlar kaydedildi.
        </p>
      ) : null}

      <section className="rounded-lg border border-border-token bg-surface-2 p-5">
        <h2 className="mb-4 font-heading text-lg font-bold text-text-primary">
          Hero & Hakkımda
        </h2>
        <div className="mb-4">
          <SeedNotice>
            Bu bölümdeki metinler kodda (<code className="font-mono text-xs">prisma/seed.ts</code>) da
            tutuluyor ve her deploy&apos;da oradan yeniden yazılıyor. İstatistikler ve
            iletişim bilgileri ise yalnız buradan yönetiliyor.
          </SeedNotice>
        </div>
        <BilingualTabs
          tr={
            <>
              <AdminField id="heroTitleTr" label="Hero başlık (TR)" required>
                <input id="heroTitleTr" name="heroTitleTr" type="text" required defaultValue={settings.heroTitleTr} className={inputClass} />
              </AdminField>
              <AdminField id="heroSubtitleTr" label="Hero alt başlık (TR)" required>
                <input id="heroSubtitleTr" name="heroSubtitleTr" type="text" required defaultValue={settings.heroSubtitleTr} className={inputClass} />
              </AdminField>
              <AdminField id="taglineTr" label="Tagline (TR)">
                <textarea id="taglineTr" name="taglineTr" rows={2} defaultValue={settings.taglineTr ?? ""} className={textareaClass} />
              </AdminField>
              <AdminField id="aboutTr" label="Hakkımda (TR)" required>
                <textarea id="aboutTr" name="aboutTr" required rows={6} defaultValue={settings.aboutTr} className={textareaClass} />
              </AdminField>
              <AdminField id="metaDescTr" label="Meta açıklama (TR)">
                <input id="metaDescTr" name="metaDescTr" type="text" defaultValue={settings.metaDescTr ?? ""} className={inputClass} />
              </AdminField>
            </>
          }
          en={
            <>
              <AdminField id="heroTitleEn" label="Hero başlık (EN)" required>
                <input id="heroTitleEn" name="heroTitleEn" type="text" required defaultValue={settings.heroTitleEn} className={inputClass} />
              </AdminField>
              <AdminField id="heroSubtitleEn" label="Hero alt başlık (EN)" required>
                <input id="heroSubtitleEn" name="heroSubtitleEn" type="text" required defaultValue={settings.heroSubtitleEn} className={inputClass} />
              </AdminField>
              <AdminField id="taglineEn" label="Tagline (EN)">
                <textarea id="taglineEn" name="taglineEn" rows={2} defaultValue={settings.taglineEn ?? ""} className={textareaClass} />
              </AdminField>
              <AdminField id="aboutEn" label="Hakkımda (EN)" required>
                <textarea id="aboutEn" name="aboutEn" required rows={6} defaultValue={settings.aboutEn} className={textareaClass} />
              </AdminField>
              <AdminField id="metaDescEn" label="Meta açıklama (EN)">
                <input id="metaDescEn" name="metaDescEn" type="text" defaultValue={settings.metaDescEn ?? ""} className={inputClass} />
              </AdminField>
            </>
          }
        />
      </section>

      <section className="rounded-lg border border-border-token bg-surface-2 p-5">
        <h2 className="mb-4 font-heading text-lg font-bold text-text-primary">
          İstatistikler
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <AdminField id="statsYears" label="Yıl deneyim">
            <input id="statsYears" name="statsYears" type="number" min={0} defaultValue={settings.statsYears} className={inputClass} />
          </AdminField>
          <AdminField id="statsProjects" label="Proje sayısı">
            <input id="statsProjects" name="statsProjects" type="number" min={0} defaultValue={settings.statsProjects} className={inputClass} />
          </AdminField>
          <AdminField id="statsUsers" label="Kullanıcı sayısı">
            <input id="statsUsers" name="statsUsers" type="number" min={0} defaultValue={settings.statsUsers} className={inputClass} />
          </AdminField>
        </div>
      </section>

      <section className="rounded-lg border border-border-token bg-surface-2 p-5">
        <h2 className="mb-4 font-heading text-lg font-bold text-text-primary">
          İletişim & Sosyal
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminField id="email" label="E-posta">
            <input id="email" name="email" type="email" defaultValue={settings.email ?? ""} className={inputClass} />
          </AdminField>
          <AdminField id="githubUrl" label="GitHub URL">
            <input id="githubUrl" name="githubUrl" type="text" defaultValue={settings.githubUrl ?? ""} className={inputClass} />
          </AdminField>
          <AdminField id="linkedinUrl" label="LinkedIn URL">
            <input id="linkedinUrl" name="linkedinUrl" type="text" defaultValue={settings.linkedinUrl ?? ""} className={inputClass} />
          </AdminField>
          <AdminField id="cvUrl" label="CV URL (PDF)">
            <input id="cvUrl" name="cvUrl" type="text" defaultValue={settings.cvUrl ?? ""} className={inputClass} />
          </AdminField>
        </div>
      </section>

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
