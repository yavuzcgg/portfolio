import { expect, test, type Page } from "@playwright/test";

/** Sayfa boyunca konsola düşen hataları toplar (CSP ihlalleri dahil) */
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test.describe("public site", () => {
  for (const locale of ["tr", "en"] as const) {
    test(`home page renders in ${locale}`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(`/${locale}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yavuz Çelik");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/(tr|en)$/);
      expect(errors).toEqual([]);
    });
  }

  test("thesis research is not presented as a job title", async ({ page }) => {
    // 2026-09-10: Sakarya'daki çalışma ücretli pozisyon değil, tez araştırması
    for (const locale of ["en", "tr"]) {
      await page.goto(`/${locale}`);
      await expect(page.locator("body")).not.toContainText(/Research Engineer|Araştırmacı Mühendis/);
    }
  });

  test("root redirects to a locale", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/(tr|en)$/);
  });

  test("language toggle keeps the current page", async ({ page }) => {
    await page.goto("/tr/projects");
    await page.getByRole("link", { name: "Switch to English" }).click();
    await expect(page).toHaveURL(/\/en\/projects$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("project index links to a case study", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/en/projects/formreader");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("FormReader");
    await expect(page.getByRole("heading", { name: "Problem" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("unknown project returns 404", async ({ page }) => {
    const res = await page.goto("/en/projects/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("404", { exact: true })).toBeVisible();
  });

  test("contact form shows validation errors and does not send", async ({ page }) => {
    await page.goto("/en#contact");
    await page.getByLabel("Full Name").fill("A");
    await page.locator("form").getByRole("textbox", { name: "Email" }).fill("not-an-email");
    await page.getByLabel("Your Message").fill("short");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByText("Enter a name with at least 2 characters")).toBeVisible();
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    await expect(page.getByText("Message must be at least 10 characters")).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
  });

  test("publications list both papers with a working certificate", async ({ page, request }) => {
    await page.goto("/en#publications");
    const section = page.locator("#publications");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(2);
    await expect(section).toContainText("IBIMA");
    await expect(section).toContainText("ICEECIT");
    const href = await section.getByRole("link", { name: "Certificate of presentation" }).getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });

  test("section numbers run in order", async ({ page }) => {
    await page.goto("/en");
    // Her bölümün başlık etiketindeki numara: "04 / SIDE PROJECTS"
    const numbers = await page.locator("section[aria-labelledby]").evaluateAll((sections) =>
      sections
        .map((s) => s.querySelector("p.label > span")?.textContent ?? "")
        .filter(Boolean)
        .map((t) => parseInt(t, 10)),
    );
    expect(numbers.length).toBeGreaterThanOrEqual(5);
    expect(numbers).toEqual(numbers.map((_, i) => i + 1));
  });

  test("CV download links point at real files", async ({ page, request }) => {
    await page.goto("/en");
    const href = await page.getByRole("link", { name: /Download CV/ }).first().getAttribute("href");
    expect(href).toBeTruthy();
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });
});

test.describe("security", () => {
  test("responses carry security headers", async ({ request }) => {
    const res = await request.get("/en");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("admin panel requires a session", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("admin pages are not indexed", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin");
  });
});
