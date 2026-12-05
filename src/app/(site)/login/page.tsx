import { Frame } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { one } from "@/lib/format";
import type { Query } from "@/lib/types";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const next = one(query.next) || "/dashboard";
  return (
    <div className="wrap">
      <Frame kicker="Sign in" title="Open your desk." lede="Use the account that was issued for this install. Passwords stay hashed. The session is an httpOnly cookie.">
        <LoginForm next={next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"} />
        <p className="muted">New to the desk? Register opens a member account.</p>
      </Frame>
    </div>
  );
}
