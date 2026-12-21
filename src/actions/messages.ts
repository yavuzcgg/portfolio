"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function markMessageRead(id: string, read = true) {
  if (!(await verifySession())) return;
  await prisma.contactMessage
    .update({ where: { id }, data: { read } })
    .catch(() => {});
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteMessage(id: string) {
  if (!(await verifySession())) return;
  await prisma.contactMessage.delete({ where: { id } }).catch(() => {});
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function markMessageNotSpam(id: string) {
  if (!(await verifySession())) return;
  await prisma.contactMessage
    .update({ where: { id }, data: { spam: false } })
    .catch(() => {});
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteAllSpam() {
  if (!(await verifySession())) return;
  await prisma.contactMessage.deleteMany({ where: { spam: true } }).catch(() => {});
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
