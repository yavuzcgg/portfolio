"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { rateLimited } from "@/lib/rate-limit";
import { scoreSpam } from "@/lib/spam";
import { contactSchema } from "@/lib/validations";

export type ContactState = {
  status: "idle" | "success" | "error";
  fieldErrors?: Partial<Record<"name" | "email" | "message", string>>;
};

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    website: formData.get("website") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "name" || field === "email" || field === "message") {
        fieldErrors[field] = issue.message;
      }
      // Honeypot dolduysa sessizce "başarılı" davran — bota ipucu verme
      if (field === "website") return { status: "success" };
    }
    return { status: "error", fieldErrors };
  }

  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited("contact", ip, { max: 3, windowMs: 60_000 })) {
    return { status: "error" };
  }

  // Formun açılışından gönderime kadar geçen süre (istemci zaman damgası)
  const ts = Number(formData.get("ts"));
  const elapsedMs = Number.isFinite(ts) && ts > 0 ? Date.now() - ts : undefined;
  const verdict = scoreSpam({ ...parsed.data, elapsedMs });

  try {
    await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
        spam: verdict.spam,
      },
    });
    return { status: "success" };
  } catch {
    return { status: "error" };
  }
}
