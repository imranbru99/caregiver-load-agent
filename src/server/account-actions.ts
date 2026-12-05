"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const notifyOnWeek = formData.get("notifyOnWeek") === "on";
  if (name.length < 2) return { error: "Enter a name of at least 2 characters." };
  await prisma.user.update({
    where: { id: user.id },
    data: { name, phone, address, notifyOnWeek },
  });
  await writeAudit(user.id, "profile.update", "User", user.id, `Updated profile for ${user.email}.`);
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  redirect("/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "The new password must be 8 to 72 characters." };
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) {
    return { error: "The current password does not match." };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Changed the password.");
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function markNotification(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}

export async function markAllNotifications() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications?saved=1");
}
