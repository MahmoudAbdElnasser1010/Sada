"use client";

import { useEffect, useState } from "react";
import { Role, getConsultation } from "@/lib/data";
import { Icon } from "./Icons";

/**
 * Hero illustration: a hand holding a consultation paper.
 * Every 2 seconds the paper in the hand pulls out and tucks behind the stack,
 * and the next one comes forward. Each paper names one audience it affects,
 * from a real open consultation. An echo ring pulses out on every change. Decorative, not interactive.
 * Hover pauses it; reduced motion shows a still paper.
 */

// One paper per audience, each with a real consultation that affects them.
const PAPERS: { id: string; role: Role }[] = [
  { id: "PT-2030", role: "student" },
  { id: "SC-2048", role: "business" },
  { id: "ED-0412", role: "parent" },
  { id: "HS-0219", role: "renter" },
  { id: "HC-0108", role: "healthcare" },
  { id: "HS-0301", role: "retired" },
  { id: "TR-0904", role: "driver" },
  { id: "DP-0187", role: "employee" },
];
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

const PAPER_MS = 2000;
const CYCLE_MS = 800;

export function PaperArt() {
  const papers = PAPERS.map((p) => ({ ...getConsultation(p.id)!, word: WHO[p.role] }));
  const [i, setI] = useState(0);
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

  useEffect(() => {
    if (paused || still) return;
    const t = window.setTimeout(() => {
      setPulse((p) => p + 1);
      setLeaving(i);
      setI((i + 1) % papers.length);
      window.setTimeout(() => setLeaving(null), CYCLE_MS);
    }, PAPER_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, still, papers.length]);

  const content = (n: number) => {
    const c = papers[n];
    const d = (k: number) => ({ ["--d" as string]: k });
    return (
      <div className="pa-sheet__inner">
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
          <span className="pa-word">{c.word}</span>
        </p>
      </div>
    );
  };

  return (
    <div
      className={`paper-art ${still ? "is-still" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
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
          {papers.map((c, k) => {
            const slot = (k - i + papers.length) % papers.length;
            const front = slot === 0;
            const cycling = leaving === k;
            return (
              <div
                key={c.id}
                className={`pa-sheet pa-slot-${slot} ${cycling ? "is-cycling" : ""}`}
                aria-hidden={!front}
              >
                <div key={front || cycling ? `f-${k}` : "b"} className="pa-sheet__wrap">
                  {content(k)}
                </div>
              </div>
            );
          })}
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
