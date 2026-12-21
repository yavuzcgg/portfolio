import { describe, expect, it } from "vitest";
import { firstParagraph, parseSections } from "@/lib/project-content";
import { l } from "@/lib/locale";
import { jsonLd, localizedAlternates } from "@/lib/seo";

describe("parseSections", () => {
  it("splits markdown on ## headings and keeps the intro", () => {
    const md = "Intro line\n\n## Problem\nForms are on paper.\n\n## Solution\nA pipeline.\r\n- item";
    const { intro, sections } = parseSections(md);
    expect(intro).toBe("Intro line");
    expect(sections.map((s) => s.heading)).toEqual(["Problem", "Solution"]);
    expect(sections[1]).toMatchObject({ id: "section-2", body: "A pipeline.\n- item" });
  });

  it("does not treat ### as a section", () => {
    expect(parseSections("## A\n### sub\ntext").sections).toHaveLength(1);
  });

  it("returns no sections for plain text", () => {
    expect(parseSections("just text")).toEqual({ intro: "just text", sections: [] });
  });
});

describe("firstParagraph", () => {
  it("returns the text before the first blank line", () => {
    expect(firstParagraph("One.\nStill one.\n\nTwo.")).toBe("One.\nStill one.");
  });
});

describe("l (bilingual field picker)", () => {
  const project = { titleTr: "Başlık", titleEn: "Title", count: 3 };
  it("picks the column for the locale", () => {
    expect(l(project, "title", "tr")).toBe("Başlık");
    expect(l(project, "title", "en")).toBe("Title");
  });
  it("returns an empty string for a missing or non-string field", () => {
    expect(l(project, "summary", "en")).toBe("");
  });
});

describe("localizedAlternates", () => {
  it("gives a canonical and every language for a sub page", () => {
    const alt = localizedAlternates("/projects/formreader", "en");
    expect(alt.canonical).toBe("/en/projects/formreader");
    expect(alt.languages).toMatchObject({
      tr: "/tr/projects/formreader",
      en: "/en/projects/formreader",
      "x-default": "/tr/projects/formreader",
    });
  });

  it("does not add a trailing slash for the home page", () => {
    expect(localizedAlternates("/", "tr").canonical).toBe("/tr");
  });
});

describe("jsonLd", () => {
  it("escapes < so the data cannot close the script tag", () => {
    const html = jsonLd({ name: "</script><script>alert(1)</script>" }).__html;
    expect(html).not.toContain("<");
    expect(JSON.parse(html).name).toBe("</script><script>alert(1)</script>");
  });
});
