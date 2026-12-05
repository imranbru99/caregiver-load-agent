import Link from "next/link";
import { headers } from "next/headers";
import { BoundaryLine } from "@/components/disclaimer";
import { ThemeToggle } from "@/components/theme-toggle";
import { logout } from "@/server/auth-actions";
import { isDeskRole } from "@/lib/permissions";

type HeaderUser = { name: string; role: string } | null;

const siteLinks = [
  ["/scale", "Scale"],
  ["/how-it-works", "How it works"],
  ["/tasks", "Tasks"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
];

export function SiteHeader({ user, companyName }: { user: HeaderUser; companyName: string }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" href="/">
          <strong>{companyName}</strong>
          <span>1–10</span>
        </Link>
        <nav className="nav" aria-label="Public">
          {siteLinks.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
        {user ? (
          <>
            <Link className="btn" href="/dashboard">
              Desk
            </Link>
            {isDeskRole(user.role) ? (
              <Link className="btn" href="/admin">
                Admin
              </Link>
            ) : null}
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link className="btn" href="/login">
              Sign in
            </Link>
            <Link className="btn btn-rust" href="/register">
              Open a desk
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <BoundaryLine />
          <p>
            Desk mail: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </p>
        </div>
        <nav className="footer-links" aria-label="Legal">
          <Link href="/about">About</Link>
          <Link href="/features">Features</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/boundaries">Boundaries</Link>
          <Link href="/accessibility">Accessibility</Link>
        </nav>
      </div>
    </footer>
  );
}

const deskLinks = [
  ["/dashboard", "Today"],
  ["/days", "Days"],
  ["/days/new", "Log a day"],
  ["/weeks", "Weeks"],
  ["/heavy", "Heavy"],
  ["/ledger", "Ledger"],
  ["/calendar", "Calendar"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Settings"],
];

export async function DeskFrame({
  user,
  children,
}: {
  user: { name: string; role: string };
  children: React.ReactNode;
}) {
  const path = (await headers()).get("x-pathname") || "";
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" href="/dashboard">
            <strong>Load Line</strong>
            <span>{user.name}</span>
          </Link>
          <ThemeToggle />
          <Link className="btn" href="/">
            Site
          </Link>
          {isDeskRole(user.role) ? (
            <Link className="btn" href="/admin">
              Admin
            </Link>
          ) : null}
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <div className="desk-grid">
        <nav className="side" aria-label="Desk">
          {deskLinks.map(([href, label]) => (
            <Link key={href} href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <main id="main">{children}</main>
      </div>
    </>
  );
}

const adminLinks = [
  ["/admin", "Overview"],
  ["/admin/days", "Days"],
  ["/admin/weeks", "Week files"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Matrix"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/notifications", "Notices"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Pricing"],
  ["/admin/media", "Media"],
  ["/admin/settings", "Settings"],
];

export async function AdminFrame({
  user,
  children,
}: {
  user: { name: string; role: string };
  children: React.ReactNode;
}) {
  const path = (await headers()).get("x-pathname") || "";
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" href="/admin">
            <strong>Load Line</strong>
            <span>Admin · {user.role}</span>
          </Link>
          <ThemeToggle />
          <Link className="btn" href="/dashboard">
            Desk
          </Link>
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <div className="desk-grid">
        <nav className="side" aria-label="Admin">
          {adminLinks.map(([href, label]) => (
            <Link key={href} href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <main id="main">{children}</main>
      </div>
    </>
  );
}

function current(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return path === href;
  return path === href || path.startsWith(`${href}/`);
}
