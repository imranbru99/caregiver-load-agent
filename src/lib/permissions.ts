export const PERMISSIONS = [
  {
    key: "days.read.own",
    name: "Read own days",
    description: "View the signed-in person's load scores, task counts, and week files.",
  },
  {
    key: "days.write.own",
    name: "Edit own days",
    description: "Add, update, and remove the signed-in person's load days.",
  },
  {
    key: "days.read.all",
    name: "Read every desk",
    description: "View load days and week files for every person on this install.",
  },
  {
    key: "days.write.all",
    name: "Edit every desk",
    description: "Add, update, and remove load days for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Role changes stay with an admin.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its load days. Admins only, enforced in the server action.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only, enforced in the server action.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the LOAD_WEEK queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due LOAD_WEEK jobs and enqueue a week.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the weekEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.days",
    name: "Export every desk",
    description: "Download a CSV of every person's days and week files.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["days.read.own", "days.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
