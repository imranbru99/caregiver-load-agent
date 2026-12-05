"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, safeNext, validEmail } from "@/lib/validators";

async function openSession(user: { id: string; email: string; role: { name: string } }) {
  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  if (!validEmail(email) || password.length < 8) {
    return { error: "Those details do not match an active account." };
  }
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Those details do not match an active account." };
  }
  await openSession(user);
  await writeAudit(user.id, "auth.login", "User", user.id, `Signed in ${user.email}.`);
  redirect(safeNext(formData.get("next")));
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter the name you want on the desk." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "That email already has an account." };
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { error: "The member role is not ready yet. Ask an admin to finish setup." };
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
    },
    include: { role: true },
  });
  await writeAudit(user.id, "auth.register", "User", user.id, `Opened a member desk for ${email}.`);
  await openSession(user);
  redirect("/dashboard");
}

export async function logout() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  redirect("/");
}
