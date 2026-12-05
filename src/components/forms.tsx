"use client";

import { useState } from "react";
import { useActionState } from "react";
import { SHIFTS } from "@/lib/load";
import { LoadScale } from "@/components/scale";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveDay } from "@/server/day-actions";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a desk"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={4} maxLength={120} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={12} maxLength={2000} />
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnWeek,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnWeek: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnWeek" defaultChecked={notifyOnWeek} />
        Notify me when LOAD_WEEK files a changed week
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

type Person = { id: string; name: string; email: string };

export function DayForm({
  surface,
  today,
  people,
  showOwner,
  day,
}: {
  surface: "desk" | "admin";
  today: string;
  people: Person[];
  showOwner: boolean;
  day?: {
    id: string;
    loggedOn: string;
    score: number;
    taskCount: number;
    shift: string;
    note: string;
    userId: string;
  };
}) {
  const [state, action, pending] = useActionState(saveDay, initial);
  const [score, setScore] = useState(day?.score ?? 5);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="surface" value={surface} />
      {day ? <input type="hidden" name="id" value={day.id} /> : null}
      {showOwner ? (
        <label>
          Person
          <select name="ownerId" defaultValue={day?.userId || people[0]?.id || ""} required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="ownerId" value={day?.userId || people[0]?.id || ""} />
      )}
      <label>
        Day
        <input name="loggedOn" type="date" required max={today} defaultValue={day?.loggedOn || today} />
      </label>
      <label>
        Load score (1–10)
        <select name="score" required value={score} onChange={(event) => setScore(Number(event.target.value))}>
          {Array.from({ length: 10 }, (_, index) => index + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <LoadScale value={score} caption="8, 9, and 10 sit on the rust end of the scale. The share sentence uses the week average, not one day." />
      <label>
        Task count
        <input name="taskCount" type="number" min={0} max={60} required defaultValue={day?.taskCount ?? ""} />
      </label>
      <label>
        Shift
        <select name="shift" defaultValue={day?.shift || "day"} required>
          {SHIFTS.map((shift) => (
            <option key={shift.key} value={shift.key}>
              {shift.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Note
        <textarea name="note" maxLength={500} defaultValue={day?.note || ""} />
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Saving…" : day ? "Update the day" : "Log the day"}
      </button>
    </form>
  );
}

export function UserForm({
  roles,
  canEditRole,
  fixedRoleId,
  user,
}: {
  roles: { id: string; name: string }[];
  canEditRole: boolean;
  fixedRoleId: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnWeek: boolean;
  };
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      {canEditRole ? (
        <label>
          Role
          <select name="roleId" defaultValue={user?.roleId || fixedRoleId} required>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="roleId" value={user?.roleId || fixedRoleId} />
      )}
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} defaultValue={user?.name || ""} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={user?.email || ""} />
      </label>
      <label>
        Phone
        <input name="phone" maxLength={40} defaultValue={user?.phone || ""} />
      </label>
      <label>
        Address
        <input name="address" maxLength={180} defaultValue={user?.address || ""} />
      </label>
      <label>
        {user ? "Replacement password (optional)" : "Password"}
        <input name="password" type="password" minLength={user ? undefined : 8} maxLength={72} required={!user} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user?.active ?? true} />
        Active account
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnWeek" defaultChecked={user?.notifyOnWeek ?? true} />
        Notify when a week file changes
      </label>
      {!canEditRole ? <p className="muted">Staff cannot edit roles. This account keeps its current role.</p> : null}
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Saving…" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" required minLength={4} maxLength={140} defaultValue={post?.title || ""} />
      </label>
      <label>
        Slug
        <input name="slug" maxLength={80} defaultValue={post?.slug || ""} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required minLength={12} maxLength={240} defaultValue={post?.excerpt || ""} />
      </label>
      <label>
        Author
        <input name="authorName" required minLength={2} maxLength={80} defaultValue={post?.authorName || "Adele March"} />
      </label>
      <label>
        Body
        <textarea name="content" required minLength={40} maxLength={12000} defaultValue={post?.content || ""} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} />
        Published
      </label>
      <button className="btn btn-rust" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
