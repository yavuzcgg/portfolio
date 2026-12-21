/**
 * README ekran görüntülerini üretir: docs/screenshots/*.png
 *
 *   npm run screenshots                         # canlı siteden (yavuzcelik.com)
 *   SITE=http://localhost:3000 npm run screenshots
 *
 * Admin paneli görüntüsü yalnız ADMIN_EMAIL ve ADMIN_PASSWORD tanımlıysa ve
 * SITE yerel bir adresse alınır — canlı panele betikle giriş yapılmaz.
 * Neden betik: site değiştikçe görüntüler tek komutla tazelenir, README'deki
 * görüntü ile sitenin gerçek hali birbirinden kopmaz.
 */
import "dotenv/config";
import { mkdirSync } from "node:fs";
import { chromium, devices, type Browser, type Page } from "@playwright/test";

const SITE = (process.env.SITE ?? "https://yavuzcelik.com").replace(/\/$/, "");
const OUT = "docs/screenshots";
const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

/** Hero animasyonu ve fontlar otursun */
async function open(page: Page, path: string) {
  await page.goto(SITE + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
}

async function shot(
  browser: Browser,
  name: string,
  path: string,
  options: { theme?: "dark" | "light"; mobile?: boolean; fullPage?: boolean } = {},
) {
  const context = await browser.newContext(
    options.mobile ? { ...devices["iPhone 13"] } : desktop,
  );
  // next-themes temayı localStorage'dan okur
  await context.addInitScript((theme) => {
    localStorage.setItem("theme", theme);
  }, options.theme ?? "dark");
  const page = await context.newPage();
  await open(page, path);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: options.fullPage });
  await context.close();
  console.log(`  ${name}.png`);
}

async function adminShot(browser: Browser) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const local = /^http:\/\/(localhost|127\.0\.0\.1)/.test(SITE);
  if (!local || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log("  admin.png atlandı (yerel SITE ve ADMIN_* gerekli)");
    return;
  }
  const context = await browser.newContext(desktop);
  const page = await context.newPage();
  await open(page, "/admin/login");
  await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
  await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/admin(?!\/login)/);
  await open(page, "/admin/projects");
  await page.screenshot({ path: `${OUT}/admin.png` });
  await context.close();
  console.log("  admin.png");
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  console.log(`Kaynak: ${SITE}`);
  const browser = await chromium.launch();
  try {
    await shot(browser, "home-dark", "/en");
    await shot(browser, "home-light", "/en", { theme: "light" });
    await shot(browser, "case-study", "/en/projects/formreader");
    await shot(browser, "mobile", "/en", { mobile: true });
    await adminShot(browser);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
