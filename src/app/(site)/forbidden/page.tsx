import Link from "next/link";
import { Frame } from "@/components/bits";

export const metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <div className="wrap">
      <Frame kicker="Forbidden" title="This action is outside your role.">
        <div className="prose">
          <p>
            You are signed in, and the page or the server action refused the request. Members stay on their own days.
            Staff cannot edit roles or delete accounts. Those refusals happen in the server actions, not only by hiding
            a button.
          </p>
          <p>
            <Link className="btn btn-rust" href="/dashboard">
              Return to the desk
            </Link>
          </p>
        </div>
      </Frame>
    </div>
  );
}
