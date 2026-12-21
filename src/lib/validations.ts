import { z } from "zod";
import {
  ProjectCategory,
  ProjectKind,
  ProjectStatus,
  SkillCategory,
} from "@/generated/prisma/enums";

export const loginSchema = z.object({
  email: z.email("Geçerli bir e-posta girin"),
  password: z.string().min(1, "Parola gerekli"),
});

export const contactSchema = z.object({
  name: z.string().min(2, "min2").max(100, "max100"),
  email: z.email("email"),
  message: z.string().min(10, "min10").max(5000, "max5000"),
  // Honeypot — insanlar doldurmaz, botlar doldurur
  website: z.string().max(0).optional().or(z.literal("")),
});

const bilingual = (max = 5000) => ({
  tr: z.string().min(1, "Türkçe alan zorunlu").max(max),
  en: z.string().min(1, "İngilizce alan zorunlu").max(max),
});

// javascript: gibi tehlikeli protokolleri reddeder — href olarak render edilen
// tüm alanlar bundan geçer (stored XSS önlemi). "//site" ve "/\\site" tarayıcıda
// protokolden bağımsız dış adrestir; site içi yol sayılmaz.
const safeUrl = (max: number) =>
  z
    .string()
    .max(max)
    .refine(
      (v) => v === "" || /^\/(?![/\\])/.test(v) || /^https?:\/\//i.test(v),
      "Sadece http(s) URL veya / ile başlayan yol",
    )
    .optional()
    .or(z.literal(""));

export const projectSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Sadece küçük harf, rakam ve tire"),
  titleTr: bilingual(150).tr,
  titleEn: bilingual(150).en,
  summaryTr: bilingual(500).tr,
  summaryEn: bilingual(500).en,
  descriptionTr: bilingual(20000).tr,
  descriptionEn: bilingual(20000).en,
  highlightTr: z.string().max(150).optional().or(z.literal("")),
  highlightEn: z.string().max(150).optional().or(z.literal("")),
  coverImageUrl: safeUrl(500),
  techStack: z.array(z.string().min(1).max(50)).max(15),
  category: z.enum(ProjectCategory),
  kind: z.enum(ProjectKind),
  status: z.enum(ProjectStatus),
  featured: z.boolean(),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  githubUrl: safeUrl(300),
  liveUrl: safeUrl(300),
});

export const skillSchema = z.object({
  name: z.string().min(1).max(60),
  // Prisma enum'undan türetilir: şemaya eklenen kategori burada da geçerli olur
  category: z.enum(SkillCategory),
  level: z.number().int().min(1).max(5),
  sortOrder: z.number().int().min(0).max(999),
});

export const experienceSchema = z.object({
  company: z.string().min(1).max(120),
  roleTr: z.string().min(1).max(120),
  roleEn: z.string().min(1).max(120),
  descriptionTr: z.string().min(1).max(5000),
  descriptionEn: z.string().min(1).max(5000),
  location: z.string().max(120).optional().or(z.literal("")),
  startDate: z.iso.date("Geçersiz başlangıç tarihi (YYYY-AA-GG)"),
  endDate: z.iso
    .date("Geçersiz bitiş tarihi (YYYY-AA-GG)")
    .optional()
    .or(z.literal("")),
  sortOrder: z.number().int().min(0).max(999),
});

export const settingsSchema = z.object({
  heroTitleTr: z.string().min(1).max(120),
  heroTitleEn: z.string().min(1).max(120),
  heroSubtitleTr: z.string().min(1).max(160),
  heroSubtitleEn: z.string().min(1).max(160),
  taglineTr: z.string().max(300).optional().or(z.literal("")),
  taglineEn: z.string().max(300).optional().or(z.literal("")),
  aboutTr: z.string().min(1).max(5000),
  aboutEn: z.string().min(1).max(5000),
  metaDescTr: z.string().max(200).optional().or(z.literal("")),
  metaDescEn: z.string().max(200).optional().or(z.literal("")),
  statsYears: z.number().int().min(0).max(60),
  statsProjects: z.number().int().min(0).max(999),
  statsUsers: z.number().int().min(0).max(100000000),
  email: z.string().max(150).optional().or(z.literal("")),
  githubUrl: safeUrl(300),
  linkedinUrl: safeUrl(300),
  cvUrl: safeUrl(500),
});
