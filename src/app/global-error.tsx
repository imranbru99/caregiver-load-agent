"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#e6e1da", color: "#2c2926", fontFamily: "Georgia, serif" }}>
        <main id="main" style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#b8431f" }}>Load Line</p>
          <h1 style={{ textDecoration: "underline", textDecorationColor: "#b8431f" }}>The desk could not open.</h1>
          <p>The root layout failed. Your notes are still in the SQLite file on this machine.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ background: "#b8431f", color: "#fff8f4", border: 0, borderRadius: 999, padding: "0.5rem 1rem" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
