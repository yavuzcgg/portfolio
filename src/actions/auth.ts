"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";
import { rateLimited } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "E-posta ve parola gerekli" };
  }

  // Brute-force koruması — DB sorgusu ve bcrypt'ten ÖNCE (CPU-DoS'u da kapatır)
  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited("login", ip, { max: 5, windowMs: 15 * 60_000 })) {
    return { error: "Çok fazla deneme — lütfen daha sonra tekrar deneyin" };
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
  });

  // Kullanıcı yokken de aynı süre harcansın (timing farkını azaltır)
  const hash =
    user?.passwordHash ??
    "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalid1234";
  const valid = await bcrypt.compare(parsed.data.password, hash);

  if (!user || !valid) {
    return { error: "E-posta veya parola hatalı" };
  }

  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
