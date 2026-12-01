"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const NAV = [
  { href: "/consultations/", label: "Consultations" },
  { href: "/topics/", label: "Topics" },
  { href: "/departments/", label: "Departments" },
  { href: "/outcomes/", label: "Outcomes" },
  { href: "/how-it-works/", label: "How it works" },
];

export function SiteHeader() {
  const path = usePathname() || "/";
  const isOn = (href: string) => path.startsWith(href.replace(/\/$/, ""));
  return (
    <>
      <div className="gov-bar">
        <div className="wrap gov-bar__inner">
          <span className="gov-bar__official">
            <span className="gov-bar__flag" aria-hidden="true" />
            An official public consultation platform <span className="gov-bar__muted">· fictional prototype</span>
          </span>
          <span className="gov-bar__links">
            <Link href="/how-it-works/#help">Help</Link>
            <Link href="/how-it-works/#accessibility">Accessibility</Link>
            <button type="button" title="Arabic version (not in prototype)" lang="ar">
              العربية
            </button>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <Link href="/" className="brand" aria-label="Sada home">
            <Logo />
          </Link>
          <div className="site-header__actions">
            <Link href="/my-responses/" className={`hdr-link ${isOn("/my-responses") ? "is-on" : ""}`}>
              My responses
            </Link>
            <button className="btn btn--primary btn--sm" type="button" title="Prototype: you are treated as signed in when responding">
              Sign in with National ID
            </button>
          </div>
        </div>
        <div className="site-nav-row">
          <nav className="wrap site-nav" aria-label="Main">
            <Link href="/" className={path === "/" ? "is-on" : ""} aria-current={path === "/" ? "page" : undefined}>
              Home
            </Link>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={isOn(n.href) ? "is-on" : ""} aria-current={isOn(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <Link href="/#ask" className="site-nav__ask">
              Ask Sada
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Logo dark />
            <p className="site-footer__note">
              Read what the government proposes, see how it may affect you, have your say, and see what changed.
            </p>
          </div>
          <nav aria-label="Participate">
            <h2 className="site-footer__h">Participate</h2>
            <ul>
              <li><Link href="/#ask">Ask Sada</Link></li>
              <li><Link href="/consultations/">Open consultations</Link></li>
              <li><Link href="/consultations/?closing=1">Closing this week</Link></li>
              <li><Link href="/my-responses/">My responses</Link></li>
            </ul>
          </nav>
          <nav aria-label="Browse">
            <h2 className="site-footer__h">Browse</h2>
            <ul>
              <li><Link href="/topics/">Topics</Link></li>
              <li><Link href="/departments/">Departments</Link></li>
              <li><Link href="/outcomes/">Outcomes</Link></li>
            </ul>
          </nav>
          <nav aria-label="About">
            <h2 className="site-footer__h">About Sada</h2>
            <ul>
              <li><Link href="/how-it-works/">How consultations work</Link></li>
              <li><Link href="/how-it-works/#assistant">How the assistant works</Link></li>
              <li><Link href="/how-it-works/#data">Your data and privacy</Link></li>
              <li><Link href="/how-it-works/#accessibility">Accessibility</Link></li>
            </ul>
          </nav>
        </div>
        <div className="site-footer__base">
          <span>© 2026 Sada · Fictional prototype for a UX design challenge. All consultations, figures and IDs are invented.</span>
          <span>Open data · Contact · Terms</span>
        </div>
      </div>
    </footer>
  );
}
