"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { isoDate, parseDay, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueLoadWeek, processDueJobs } from "@/lib/jobs";
import { can, isAdmin } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, localPath, slugify, validEmail } from "@/lib/validators";
import { requireDesk, requirePermission } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  let roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnWeek = formData.get("notifyOnWeek") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const memberRole = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!memberRole) return { error: "The member role is missing." };

  if (!isAdmin(actor)) {
    if (!id && roleId !== memberRole.id) {
      return { error: "Staff accounts cannot edit roles." };
    }
  }

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (!isAdmin(actor) && role.name !== "USER" && !id) {
    return { error: "Staff accounts cannot edit roles." };
  }

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "Account not found." };
    if (!isAdmin(actor) && existing.roleId !== roleId) {
      return { error: "Staff accounts cannot edit roles." };
    }
    if (!isAdmin(actor) && existing.role.name === "ADMIN") {
      return { error: "Staff accounts cannot edit an admin." };
    }
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) return { error: "Keep at least one admin account." };
    }
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId: isAdmin(actor) ? roleId : existing.roleId,
        active,
        notifyOnWeek,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if (!isAdmin(actor)) roleId = memberRole.id;
  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId,
      active,
      notifyOnWeek,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireDesk();
  if (!isAdmin(actor) || !can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireDesk();
  if (!isAdmin(actor) || !can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const entries: Array<[string, string]> = [
    ["companyName", cleanText(formData.get("companyName"), 80) || "Load Line"],
    ["supportEmail", cleanEmail(formData.get("supportEmail")) || "hello@loadline.test"],
    ["deskName", cleanText(formData.get("deskName"), 80) || "Care desk"],
    ["weekEnabled", formData.get("weekEnabled") === "on" ? "true" : "false"],
  ];
  if (!validEmail(entries[1][1])) redirect("/admin/settings?error=email");
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `weekEnabled=${entries[3][1]}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  revalidatePath("/weeks");
  revalidatePath("/settings");
  redirect("/admin/settings?saved=1");
}

export async function enqueueWeek(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const userId = String(formData.get("userId") || "");
  const day = parseDay(String(formData.get("weekOf") || ""));
  const person = await prisma.user.findUnique({ where: { id: userId } });
  if (!person) redirect("/admin/jobs?error=person");
  if (!day) redirect("/admin/jobs?error=week");
  const monday = weekStartOf(day);
  const job = await enqueueLoadWeek(person.id, monday, actor.id);
  await writeAudit(actor.id, "job.enqueue", "Job", job?.id ?? null, `LOAD_WEEK for ${person.email} week of ${isoDate(monday)}.`);
  revalidatePath("/admin/jobs");
  redirect(job ? `/admin/jobs/${job.id}?saved=1` : "/admin/jobs?saved=1");
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  revalidatePath("/admin");
  revalidatePath("/admin/jobs");
  revalidatePath("/admin/weeks");
  revalidatePath("/weeks");
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 240);
  const content = cleanText(formData.get("content"), 12000);
  const authorName = cleanText(formData.get("authorName"), 80);
  const slugInput = cleanText(formData.get("slug"), 80);
  const published = formData.get("published") === "on";
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter an excerpt." };
  if (content.length < 40) return { error: "Write the post before saving it." };
  if (authorName.length < 2) return { error: "Enter the author name." };
  const slug = slugify(slugInput || title);
  const clash = await prisma.blogPost.findFirst({ where: id ? { slug, NOT: { id } } : { slug } });
  if (clash) return { error: "That slug is already used." };
  if (id) {
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, slug, published },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${slug}.`);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    bounce(`/admin/blog/${id}`);
  }
  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, slug, published },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${slug}.`);
  revalidatePath("/blog");
  bounce(`/admin/blog/${created.id}`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Deleted ${post.slug}.`);
  revalidatePath("/blog");
  redirect("/admin/blog?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.deleteMany({ where: { id } });
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, "Removed a contact message.");
  revalidatePath("/admin/contacts");
  redirect("/admin/contacts?saved=1");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=description");
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, `Saved quote from ${name}.`);
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.deleteMany({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = cleanText(formData.get("features"), 800);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || description.length < 8) redirect("/admin/pricing?error=description");
  const data = {
    name,
    price,
    period: period || "local install",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, `Saved plan ${name}.`);
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.deleteMany({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a plan.");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = localPath(formData.get("path"));
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (!path || name.length < 2 || mime.length < 3) redirect("/admin/media?error=path");
  const data = { name, path, mime, note };
  if (id) await prisma.mediaAsset.update({ where: { id }, data });
  else await prisma.mediaAsset.create({ data });
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, `Registered ${path}.`);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.deleteMany({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media register row.");
  redirect("/admin/media?saved=1");
}
