"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Role, daysLeft, getConsultation, shortDate } from "@/lib/data";
import { Icon } from "./Icons";

/**
 * Hero illustration: a hand holding a consultation paper.
 * The papers swap (real open consultations), and on each paper the word for
 * who it affects rolls through that consultation's real audiences.
 * Hover or focus pauses it; reduced motion shows a still paper.
 */

const PAPERS = ["PT-2030", "DP-0187", "ED-0412", "FS-0311"];
const WHO: Record<Role, string> = {
  business: "business owners",
  employee: "employees",
  parent: "parents",
  student: "students",
  driver: "drivers",
  renter: "renters",
  healthcare: "healthcare workers",
  retired: "retirees",
};

const WORD_MS = 1700;
const OUT_MS = 650;

export function PaperArt() {
  const papers = PAPERS.map((id) => getConsultation(id)!).filter(Boolean);
  const [i, setI] = useState(0);
  const [w, setW] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const words = papers[i].roles.map((r) => WHO[r]);

  useEffect(() => {
    if (paused || still) return;
    const t = window.setTimeout(() => {
      if (w < words.length - 1) {
        setW(w + 1);
      } else {
        setLeaving(i);
        setI((i + 1) % papers.length);
        setW(0);
        window.setTimeout(() => setLeaving(null), OUT_MS);
      }
    }, w === words.length - 1 ? WORD_MS + 500 : WORD_MS);
    return () => window.clearTimeout(t);
  }, [w, i, paused, still, words.length, papers.length]);

  const sheet = (n: number, cls: string, live: boolean) => {
    const c = papers[n];
    const left = daysLeft(c.closes);
    const ws = c.roles.map((r) => WHO[r]);
    return (
      <div className={`pa-sheet ${cls}`} key={`${cls}-${c.id}`} aria-hidden={!live}>
        <div className="pa-sheet__head">
          <span className="pa-sheet__topic">
            <Icon name={c.topic} size={13} /> {c.topic}
          </span>
          <span className="pa-sheet__ref">{c.id}</span>
        </div>
        <p className="pa-sheet__kicker">Public consultation</p>
        <p className="pa-sheet__title">{c.title}</p>
        <p className="pa-sheet__dept">{c.department}</p>
        <span className="pa-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <p className="pa-sheet__who">
          This could change things for
          <span className="pa-word" aria-live={live ? "polite" : undefined}>
            <span key={`${c.id}-${live ? w : 0}`} className="pa-word__in">
              {ws[live ? w : 0]}
            </span>
          </span>
        </p>
        <div className="pa-sheet__foot">
          <span className={`pa-status ${left <= 7 ? "is-soon" : ""}`}>
            <span className="pa-status__dot" />
            {left <= 7 ? `Closes in ${left} days` : `Closes ${shortDate(c.closes)}`}
          </span>
          <span className="pa-stamp">Have your say</span>
        </div>
      </div>
    );
  };

  const current = papers[i];

  return (
    <div
      className={`paper-art ${still ? "is-still" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <svg className="pa-bg" viewBox="0 0 520 560" aria-hidden="true" preserveAspectRatio="none">
        {[90, 160, 230, 300, 370].map((r, k) => (
          <circle key={r} cx="270" cy="300" r={r} fill="none" stroke="#1D5BD8" strokeOpacity={0.16 - k * 0.028} strokeWidth="1.5" />
        ))}
      </svg>

      <div className="pa-float">
      {/* Hand, behind the paper: palm and fingers */}
      <svg className="pa-hand pa-hand--back" viewBox="0 0 520 560" aria-hidden="true">
        <g transform="rotate(-5 260 260)">
          <rect x="262" y="404" width="112" height="120" rx="40" fill="#D9A07A" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={352} y={392 + k * 22} width="40" height="24" rx="12" fill="#CF9470" />
          ))}
        </g>
      </svg>

      {/* Paper stack */}
      <div className="pa-stack">
        <div className="pa-sheet pa-sheet--back2" aria-hidden="true" />
        <div className="pa-sheet pa-sheet--back1" aria-hidden="true" />
        {leaving !== null && sheet(leaving, "is-leaving", false)}
        <Link href={`/consultations/${current.id}/`} className="pa-link" aria-label={`Open consultation: ${current.title}`}>
          {sheet(i, "is-front", true)}
        </Link>
      </div>

      {/* Hand, in front of the paper: thumb, knuckles, sleeve */}
      <svg className="pa-hand pa-hand--front" viewBox="0 0 520 560" aria-hidden="true">
        <g transform="rotate(-5 260 260)">
          {/* fist below the paper's edge */}
          <path d="M262 452 h112 v34 a38 38 0 0 1 -38 38 h-36 a38 38 0 0 1 -38 -38 z" fill="#D9A07A" />
          <path d="M290 474 q18 6 36 0 M296 492 q16 5 30 0" fill="none" stroke="#B9805C" strokeWidth="3" strokeLinecap="round" opacity=".55" />
          {/* thumb pressing on the paper */}
          <ellipse cx="262" cy="456" rx="20" ry="6" fill="#12306E" opacity=".12" />
          <g transform="rotate(-28 270 476)">
            <rect x="252" y="414" width="36" height="76" rx="18" fill="#D9A07A" />
            <rect x="259" y="420" width="22" height="24" rx="10" fill="#EFC3A4" />
          </g>
          {/* sleeve */}
          <path d="M252 516 h132 l18 60 h-168 z" fill="#1D5BD8" />
          <rect x="248" y="506" width="140" height="24" rx="10" fill="#12306E" />
        </g>
      </svg>
      </div>
    </div>
  );
}
