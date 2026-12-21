import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";

/** Public sayfaları iki dilde de tazeler. */
export function revalidatePublic(slug?: string) {
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/projects`);
    if (slug) revalidatePath(`/${locale}/projects/${slug}`);
  }
}
