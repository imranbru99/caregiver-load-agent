import { Frame, SavedNote } from "@/components/bits";
import { PasswordForm, ProfileForm } from "@/components/forms";
import type { Query } from "@/lib/types";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<Query> }) {
  const [query, user] = await Promise.all([searchParams, requireUser()]);
  return (
    <Frame kicker="Profile" title={user.name} lede={`${user.email} · ${user.role}. Email changes are made by an admin.`}>
      <SavedNote query={query} />
      <div className="grid-2">
        <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnWeek={user.notifyOnWeek} />
        <PasswordForm />
      </div>
    </Frame>
  );
}
