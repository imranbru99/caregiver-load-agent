import Link from "next/link";
import { Frame } from "@/components/bits";

export const metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <div className="wrap">
      <Frame
        kicker="Server error"
        title="This page explains a failure. It does not cause one."
        lede="If a desk page throws, the error view lets you try again. The load days remain in the SQLite file."
      >
        <div className="prose">
          <p>
            Use this route when you want to read what happened without repeating it. Check that the database file is
            present, that JWT_SECRET is set, and that a migration has been applied. Then return to the page you wanted.
          </p>
          <p>
            <Link className="btn" href="/">
              Home
            </Link>
          </p>
        </div>
      </Frame>
    </div>
  );
}
