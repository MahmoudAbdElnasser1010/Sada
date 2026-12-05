"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Icon } from "./Icons";
import { Logo } from "./Logo";
import { CONSULTATIONS } from "@/lib/data";

const OPEN_COUNT = CONSULTATIONS.filter((c) => c.stage === 1).length;

const NAV: { href: string; label: string; primary?: boolean }[] = [
  { href: "/consultations/", label: "Browse consultations", primary: true },
  { href: "/topics/", label: "Topics" },
  { href: "/outcomes/", label: "Outcomes" },
  { href: "/how-it-works/", label: "How it works" },
];

export function SiteHeader() {
  const path = usePathname() || "/";
  const isOn = (href: string) => path.startsWith(href.replace(/\/$/, ""));
  const router = useRouter();
  const [q, setQ] = useState("");

  function find(e: FormEvent) {
    e.preventDefault();
    const term = q.trim();
    const url = term ? `/consultations/?q=${encodeURIComponent(term)}` : "/consultations/";
    router.push(url);
    // If the list is already open it won't remount, so tell it about the new search.
    window.dispatchEvent(new CustomEvent("sada:find", { detail: term }));
  }

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <Link href="/" className="brand" aria-label="Sada home">
          <Logo />
        </Link>
        <nav className="site-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`${n.primary ? "nav-primary" : ""} ${isOn(n.href) ? "is-on" : ""}`}
              aria-current={isOn(n.href) ? "page" : undefined}
            >
              {n.label}
              {n.primary && (
                <span className="nav-count" aria-label={`${OPEN_COUNT} open`}>
                  {OPEN_COUNT}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="site-header__actions">
          <form className="hdr-search" role="search" onSubmit={find}>
            <label htmlFor="hdr-search-input" className="sr-only">
              Find consultations
            </label>
            <Icon name="search" size={16} />
            <input
              id="hdr-search-input"
              type="search"
              placeholder="Find consultations"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="sr-only">
              Find consultations
            </button>
          </form>
          <button
            type="button"
            className="hdr-lang"
            aria-label="Switch to Arabic, العربية"
            title="العربية: Arabic version (not in this prototype)"
          >
            <Icon name="translate" size={20} />
          </button>
          <Link href="/my-responses/" className={`hdr-link ${isOn("/my-responses") ? "is-on" : ""}`}>
            My responses
          </Link>
          <button className="btn btn--dark btn--sm" type="button" title="Prototype: you are treated as signed in when responding">
            Sign in
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="site-footer__grid">
          <div>
            <Logo />
            <p className="site-footer__note">
              The national platform for public consultation. Read what the government proposes, have your say, and see what
              changed.
            </p>
          </div>
          <nav aria-label="Participate">
            <h2 className="site-footer__h">Participate</h2>
            <ul>
              <li><Link href="/">Ask Sada</Link></li>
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
            <h2 className="site-footer__h">About</h2>
            <ul>
              <li><Link href="/how-it-works/">How consultations work</Link></li>
              <li><Link href="/how-it-works/#assistant">How the assistant works</Link></li>
              <li><Link href="/how-it-works/#data">Privacy</Link></li>
              <li><Link href="/how-it-works/#accessibility">Accessibility</Link></li>
            </ul>
          </nav>
        </div>
        <p className="site-footer__base">
          Sada is a fictional prototype made for a UX design challenge. All consultations, figures and reference numbers are
          invented.
        </p>
      </div>
    </footer>
  );
}
