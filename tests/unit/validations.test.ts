import { describe, expect, it } from "vitest";
import {
  contactSchema,
  projectSchema,
  skillSchema,
} from "@/lib/validations";
import { SkillCategory } from "@/generated/prisma/enums";

describe("contactSchema", () => {
  const valid = {
    name: "Ayşe",
    email: "ayse@example.com",
    message: "Merhaba, bir proje hakkında konuşmak isterim.",
    website: "",
  };

  it("accepts a valid message", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a filled honeypot", () => {
    const result = contactSchema.safeParse({ ...valid, website: "http://spam.example" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["website"]);
  });

  it.each([
    ["name", "A"],
    ["email", "not-an-email"],
    ["message", "too short"],
  ])("rejects an invalid %s", (field, value) => {
    const result = contactSchema.safeParse({ ...valid, [field]: value });
    expect(result.success).toBe(false);
  });
});

describe("projectSchema URL fields", () => {
  const valid = {
    slug: "my-project",
    titleTr: "Başlık",
    titleEn: "Title",
    summaryTr: "Özet",
    summaryEn: "Summary",
    descriptionTr: "Açıklama",
    descriptionEn: "Description",
    techStack: [".NET"],
    category: "WEB",
    featured: false,
    published: true,
    sortOrder: 0,
    kind: "PERSONAL",
    status: "IN_PROGRESS",
    githubUrl: "https://github.com/yavuzcgg/x",
    liveUrl: "",
    coverImageUrl: "/uploads/cover.png",
  };

  it("accepts http(s) URLs, site paths and empty strings", () => {
    expect(projectSchema.safeParse(valid).success).toBe(true);
  });

  // href olarak render edilen alanlar: javascript:/data: stored XSS'e kapı açar
  it.each(["javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,<script>", "//evil.example", "/\\evil.example"])(
    "rejects %s",
    (url) => {
      expect(projectSchema.safeParse({ ...valid, githubUrl: url }).success).toBe(false);
    },
  );

  it("rejects a slug with capitals or spaces", () => {
    expect(projectSchema.safeParse({ ...valid, slug: "My Project" }).success).toBe(false);
  });
});

describe("skillSchema", () => {
  // Admin formu Prisma enum'undaki her kategoriyi gönderebilir; şema hepsini kabul etmeli
  it.each(Object.values(SkillCategory))("accepts the %s category", (category) => {
    const result = skillSchema.safeParse({ name: "Python", category, level: 3, sortOrder: 0 });
    expect(result.success).toBe(true);
  });
});
