"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Role, fmt, getConsultation } from "@/lib/data";
import { Icon } from "./Icons";

/**
 * Hero illustration: a hand holding a consultation paper.
 * The papers swap (real open consultations); on each paper the word for who
 * it affects rolls through that consultation's real audiences, and the
 * response count counts up. An echo ring pulses out on every change.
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

const WORD_MS = 1800;
const LAST_WORD_MS = 2400;
const OUT_MS = 800;
const WORD_OUT_MS = 420;

function useCountUp(target: number, run: number, still: boolean) {
  const [n, setN] = useState(target);
  useEffect(() => {
    if (still) {
      setN(target);
      return;
    }
    setN(0);
    let raf = 0;
    let t0 = 0;
    const dur = 1100;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const start = window.setTimeout(() => (raf = requestAnimationFrame(tick)), 350);
    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, [target, run, still]);
  return n;
}

export function PaperArt() {
  const papers = PAPERS.map((id) => getConsultation(id)!).filter(Boolean);
  const [i, setI] = useState(0);
  const [w, setW] = useState(0);
  const [prevWord, setPrevWord] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [pulse, setPulse] = useState(0);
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
  const count = useCountUp(papers[i].responses, i, still);

  useEffect(() => {
    if (paused || still) return;
    const last = w >= words.length - 1;
    const t = window.setTimeout(() => {
      setPulse((p) => p + 1);
      if (!last) {
        setPrevWord(words[w]);
        setW(w + 1);
        window.setTimeout(() => setPrevWord(null), WORD_OUT_MS);
      } else {
        setPrevWord(null);
        setLeaving(i);
        setI((i + 1) % papers.length);
        setW(0);
        window.setTimeout(() => setLeaving(null), OUT_MS);
      }
    }, last ? LAST_WORD_MS : WORD_MS);
    return () => window.clearTimeout(t);
  }, [w, i, paused, still, words, papers.length]);

  const sheet = (n: number, cls: string, live: boolean) => {
    const c = papers[n];
    const ws = c.roles.map((r) => WHO[r]);
    const word = live ? ws[w] : ws[ws.length - 1];
    const d = (k: number) => ({ ["--d" as string]: k });
    return (
      <div className={`pa-sheet ${cls}`} key={`${cls}-${c.id}`} aria-hidden={!live}>
        <div className="pa-sheet__head pa-rise" style={d(0)}>
          <span className="pa-sheet__topic">
            <Icon name={c.topic} size={13} /> {c.topic}
          </span>
          <span className="pa-sheet__ref">{c.id}</span>
        </div>
        <p className="pa-sheet__kicker pa-rise" style={d(1)}>
          Public consultation
        </p>
        <p className="pa-sheet__title pa-rise" style={d(2)}>
          {c.title}
        </p>
        <p className="pa-sheet__dept pa-rise" style={d(3)}>
          {c.department}
        </p>
        <span className="pa-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <p className="pa-sheet__who pa-rise" style={d(5)}>
          This could change things for
          <span className="pa-word" aria-live={live ? "polite" : undefined}>
            {live && prevWord && (
              <span key={`out-${prevWord}`} className="pa-word__out" aria-hidden="true">
                {prevWord}
              </span>
            )}
            <span key={`${c.id}-${word}`} className="pa-word__in">
              {word}
            </span>
          </span>
        </p>
        <div className="pa-sheet__foot pa-rise" style={d(6)}>
          <span className="pa-count">
            <strong>{fmt(live ? count : c.responses)}</strong> responses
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
        {[100, 165, 230].map((r, k) => (
          <circle key={r} cx="270" cy="290" r={r} fill="none" stroke="#1D5BD8" strokeOpacity={0.14 - k * 0.04} strokeWidth="1.5" />
        ))}
      </svg>
      {pulse > 0 && <span key={pulse} className="pa-pulse" aria-hidden="true" />}

      <div className="pa-float">
        {/* Hand, behind the paper */}
        <svg className="pa-hand pa-hand--back" viewBox="0 0 520 560" aria-hidden="true">
          <g transform="rotate(-5 260 260)">
            <rect x="262" y="404" width="112" height="120" rx="40" fill="#D9A07A" />
          </g>
        </svg>

        {/* Paper stack */}
        <div className="pa-stack">
          <div key={`b2-${i}`} className="pa-sheet pa-sheet--back2" aria-hidden="true" />
          <div key={`b1-${i}`} className="pa-sheet pa-sheet--back1" aria-hidden="true" />
          <Link href={`/consultations/${current.id}/`} className="pa-link" aria-label={`Open consultation: ${current.title}`}>
            {sheet(i, "is-front", true)}
          </Link>
          {leaving !== null && sheet(leaving, "is-leaving", false)}
        </div>

        {/* Hand, in front of the paper: fist, thumb, sleeve */}
        <svg className="pa-hand pa-hand--front" viewBox="0 0 520 560" aria-hidden="true">
          <g transform="rotate(-5 260 260)">
            <path d="M262 452 h112 v34 a38 38 0 0 1 -38 38 h-36 a38 38 0 0 1 -38 -38 z" fill="#D9A07A" />
            <path d="M290 474 q18 6 36 0 M296 492 q16 5 30 0" fill="none" stroke="#B9805C" strokeWidth="3" strokeLinecap="round" opacity=".55" />
            <g key={`thumb-${i}`} className="pa-thumb">
              <ellipse cx="262" cy="456" rx="20" ry="6" fill="#12306E" opacity=".12" />
              <g transform="rotate(-28 270 476)">
                <rect x="252" y="414" width="36" height="76" rx="18" fill="#D9A07A" />
                <rect x="259" y="420" width="22" height="24" rx="10" fill="#EFC3A4" />
              </g>
            </g>
            <path d="M252 516 h132 l18 60 h-168 z" fill="#1D5BD8" />
            <rect x="248" y="506" width="140" height="24" rx="10" fill="#12306E" />
          </g>
        </svg>
      </div>
    </div>
  );
}
