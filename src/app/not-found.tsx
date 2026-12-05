import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap sheet">
      <p className="kicker">Missing page</p>
      <h1 className="title">That page is not on the desk.</h1>
      <p>The address does not match a public page, a load day, or a week file.</p>
      <p>
        <Link className="btn btn-rust" href="/">
          Back to Load Line
        </Link>
      </p>
    </main>
  );
}
