"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap sheet">
      <p className="kicker">Desk stalled</p>
      <h1 className="title">This page could not finish.</h1>
      <p>The load days stay in the local database. Try the page again, or read what a server error means on this install.</p>
      <p className="pager">
        <button className="btn btn-rust" type="button" onClick={() => reset()}>
          Try again
        </button>
        <a className="btn" href="/server-error">
          Server error page
        </a>
      </p>
    </div>
  );
}
