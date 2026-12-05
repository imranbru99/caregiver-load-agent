import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap">
      <Frame kicker="Privacy" title="The log stays on this machine.">
        <div className="prose">
          <p>
            Load Line stores accounts, load days, week files, notices, contact messages, and the audit log in a SQLite
            file at prisma/dev.db. Nothing in the product ships that file to a hosted service.
          </p>
          <p>
            Passwords are hashed with bcrypt before they are stored. The session is a JWT signed with HS256 and kept in
            an httpOnly cookie named loadline_session. The cookie is not readable by page scripts. It lasts seven days.
          </p>
          <p>
            A member sees their own days and week files. Staff and admin can read every desk because that is the point
            of a shared household install. CSV downloads follow the same rule.
          </p>
          <p>
            The contact form stores the message you type. It does not send email. The journal is public when a post is
            marked published. Drafts are not.
          </p>
          <p>
            You can ask an admin to deactivate or delete an account. Deletion removes the user and the days and week
            files tied to that user. Staff cannot perform that deletion.
          </p>
          <BoundaryLine />
        </div>
      </Frame>
    </div>
  );
}
