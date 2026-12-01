import Link from "next/link";
import { EchoGlyph } from "./Echo";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link href="/" className="brand" aria-label="Sada home">
          <span className="brand__mark">
            <EchoGlyph size={18} />
          </span>
          <span className="brand__word">Sada</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href="/consultations/">Consultations</Link>
          <Link href="/#browse">Topics</Link>
          <Link href="/#browse">Departments</Link>
          <Link href="/#outcomes">Outcomes</Link>
          <Link href="/#how">How it works</Link>
        </nav>
        <div className="site-utils">
          <Link href="/consultations/" className="util-link" aria-label="Search consultations">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>
          <button className="util-link util-link--text" type="button" title="Arabic version (not in prototype)">
            العربية
          </button>
          <button className="btn btn--light btn--sm" type="button" title="Prototype: you are treated as signed in when responding">
            Sign in with National ID
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <div>
          <div className="brand">
            <span className="brand__mark">
              <EchoGlyph size={18} />
            </span>
            <span className="brand__word">Sada</span>
          </div>
          <p className="site-footer__note">
            A fictional national participation platform. Prototype for a UX design challenge. All consultations, figures and
            IDs are invented.
          </p>
        </div>
        <ul className="footer-links">
          <li>Accessibility statement</li>
          <li>Open data: all published responses</li>
          <li>Privacy and your data</li>
          <li>Contact</li>
        </ul>
      </div>
    </footer>
  );
}
