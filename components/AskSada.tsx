"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { CONSULTATIONS, OUTCOMES, daysLeft, fmt, getConsultation, paraRef, shortDate } from "@/lib/data";
import {
  Briefing,
  Chip,
  DETAILS,
  Detail,
  PERSONA_LABEL,
  Persona,
  interpret,
  runBriefing,
} from "@/lib/sada";
import { loadBriefing, saveBriefing } from "@/lib/store";
import { EchoGlyph, EchoRings, EchoTrail } from "./Echo";
import { initials } from "./ConsultationRow";
import { SourcePanel } from "./SourcePanel";

const EXAMPLES = [
  "Is anything being decided that affects my café?",
  "What policies affect small businesses?",
  "What's changing in public transport?",
  "Show me consultations relevant to parents.",
];

type Phase = "idle" | "searching" | "results";

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function AskSada() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const closingSoon = [...open].sort((a, b) => daysLeft(a.closes) - daysLeft(b.closes)).slice(0, 3);

  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [query, setQuery] = useState("");
  const [chips, setChips] = useState<Chip[]>([]);
  const [details, setDetails] = useState<Detail[]>([]);
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [stepDone, setStepDone] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [showAlso, setShowAlso] = useState(false);
  const [source, setSource] = useState<{ id: string; refs: string[]; trigger: HTMLElement | null } | null>(null);
  const timers = useRef<number[]>([]);
  const regionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const start = useCallback((question: string, cs: Chip[], ds: Detail[], fast = false) => {
    clearTimers();
    const b = runBriefing(question, cs, ds);
    setQuery(question);
    setChips(cs);
    setDetails(ds);
    setBriefing(b);
    setShowAlso(false);
    if (prefersReduced() || fast) {
      setStepDone(4);
      setPhase("results");
      saveBriefing(b);
      return;
    }
    setPhase("searching");
    setStepDone(0);
    [700, 1400, 2100, 2800].forEach((ms, i) => {
      timers.current.push(window.setTimeout(() => setStepDone(i + 1), ms));
    });
    timers.current.push(
      window.setTimeout(() => {
        setPhase("results");
        saveBriefing(b);
      }, 3200)
    );
  }, []);

  // Restore a briefing when returning with ?q=
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qp = params.get("q");
    if (!qp) return;
    const saved = loadBriefing();
    if (saved && saved.query === qp) {
      setQuery(saved.query);
      setChips(saved.chips);
      setDetails(saved.details);
      setBriefing(saved);
      setStepDone(4);
      setPhase("results");
    } else {
      start(qp, interpret(qp).chips, []);
    }
    setTimeout(() => regionRef.current?.scrollIntoView({ block: "start" }), 0);
    return clearTimers;
  }, [start]);

  useEffect(() => {
    if (phase === "results") headingRef.current?.focus();
  }, [phase]);

  function submit(e?: FormEvent, text?: string) {
    e?.preventDefault();
    const question = (text ?? q).trim();
    if (!question) return;
    window.history.pushState(null, "", `${window.location.pathname}?q=${encodeURIComponent(question)}`);
    start(question, interpret(question).chips, []);
    setQ("");
  }

  function close() {
    clearTimers();
    setPhase("idle");
    setBriefing(null);
    saveBriefing(null);
    window.history.pushState(null, "", window.location.pathname);
  }

  function stop() {
    clearTimers();
    setPhase("idle");
    setQ(query);
    window.history.pushState(null, "", window.location.pathname);
  }

  function removeChip(id: Persona) {
    start(query, chips.filter((c) => c.id !== id), details, false);
  }
  function toggleDetail(id: Detail) {
    const next = details.includes(id) ? details.filter((d) => d !== id) : [...details, id];
    start(query, chips, next, true);
  }
  function addPersona(id: Persona) {
    if (chips.some((c) => c.id === id)) return;
    start(query, [...chips, { id, label: PERSONA_LABEL[id] }], details, false);
    setShowDetails(false);
  }

  const active = phase !== "idle";
  const subject = briefing?.subject ?? "you";

  const totalResponses = open.reduce((s, c) => s + c.responses, 0);
  const closingCount = open.filter((c) => daysLeft(c.closes) <= 7).length;

  return (
    <section ref={regionRef} className="hero-zone" aria-label="Ask Sada">
      <div className={`hero ${active ? "hero--briefing" : ""}`}>
        <EchoRings />
        <div className="wrap hero__grid">
          {/* ---------------- LEFT ---------------- */}
          <div className="hero__main">
            {!active && (
              <>
                <p className="kicker">
                  <span className="kicker__dot" /> {open.length} consultations open · {closingCount} close this week
                </p>
                <h1 className="display">
                  See what&rsquo;s being decided.
                  <span className="display__soft">Say what you think.</span>
                </h1>
                <form className={`composer ${focused ? "composer--focus" : ""}`} onSubmit={submit} role="search">
                  <label htmlFor="ask" className="composer__label">
                    <EchoGlyph size={15} /> Ask Sada
                  </label>
                  <div className="composer__row">
                    <input
                      id="ask"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setTimeout(() => setFocused(false), 150)}
                      placeholder="Ask about your work, your family or where you live…"
                      autoComplete="off"
                    />
                    <button className="composer__go" type="submit" aria-label="Ask Sada" disabled={!q.trim()}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                  <p className="composer__note">
                    {focused
                      ? "Sada reads only published consultations and official government updates."
                      : "Answers come from published consultations and can be wrong. Every answer links to its source."}
                  </p>
                </form>
                <div className="prompts" aria-label="Example questions">
                  <span className="prompts__lead">Try</span>
                  {EXAMPLES.map((ex) => (
                    <button key={ex} type="button" className="prompt" onClick={() => submit(undefined, ex)}>
                      {ex}
                    </button>
                  ))}
                </div>
                <p className="hero__browse">
                  Prefer to browse?{" "}
                  <Link href="/consultations/" className="link-light">
                    See all {open.length} open consultations →
                  </Link>
                </p>
              </>
            )}

            {active && (
              <div className="briefing">
                <div className="briefing__top">
                  <span className="kicker kicker--signal">
                    <EchoGlyph size={14} /> Sada briefing
                  </span>
                  <button className="btn btn--glass btn--sm" onClick={close}>
                    Close briefing ✕
                  </button>
                </div>
                <h1 className="briefing__q" tabIndex={-1}>
                  &ldquo;{query}&rdquo;
                </h1>

                <div className="context">
                  <p className="context__label">Here&rsquo;s how I understood your question</p>
                  <div className="context__chips">
                    {chips.map((c) => (
                      <span key={c.id} className="chip chip--context">
                        {c.label}
                        <button aria-label={`Remove ${c.label}`} onClick={() => removeChip(c.id)}>
                          ✕
                        </button>
                      </span>
                    ))}
                    <span className="chip chip--static">Any region</span>
                    {details.map((d) => (
                      <span key={d} className="chip chip--context">
                        {DETAILS.find((x) => x.id === d)!.label}
                        <button aria-label="Remove detail" onClick={() => toggleDetail(d)}>
                          ✕
                        </button>
                      </span>
                    ))}
                    <div className="add-detail">
                      <button className="chip chip--add" aria-expanded={showDetails} onClick={() => setShowDetails((v) => !v)}>
                        + Add detail
                      </button>
                      {showDetails && (
                        <div className="popover" role="menu">
                          <p className="popover__title">About your business</p>
                          {DETAILS.map((d) => (
                            <label key={d.id} className="check">
                              <input type="checkbox" checked={details.includes(d.id)} onChange={() => toggleDetail(d.id)} />
                              {d.label}
                            </label>
                          ))}
                          <p className="popover__title">Also me</p>
                          {(["parent", "driver", "renter", "transport"] as Persona[]).map((p) => (
                            <button key={p} className="popover__item" onClick={() => addPersona(p)}>
                              + {PERSONA_LABEL[p]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="context__note">Used for this search only. Edit or remove anything that&rsquo;s wrong.</p>
                </div>

                {phase === "searching" && briefing && (
                  <div className="progress" aria-live="polite">
                    <div className="progress__head">
                      <h2 className="progress__title">Checking what&rsquo;s being decided</h2>
                      <button className="link-light" onClick={stop}>
                        Stop
                      </button>
                    </div>
                    <div className="progress__bar">
                      <span style={{ width: `${(stepDone / 4) * 100}%` }} />
                    </div>
                    <ol>
                      {briefing.steps.map((s, i) => (
                        <li
                          key={s}
                          className={i < stepDone ? "pstep pstep--done" : i === stepDone ? "pstep pstep--active" : "pstep"}
                        >
                          <span className="pstep__mark" aria-hidden="true">
                            {i < stepDone ? "✓" : ""}
                          </span>
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {phase === "results" && briefing && (
                  <p className="done-line">
                    <span className="done-line__tick">✓</span> Checked {briefing.openCount} open consultations and{" "}
                    {briefing.updatesChecked} government updates · {shortDate("2026-12-01")}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ---------------- RIGHT ---------------- */}
          <aside className="hero__side">
            {!active && (
              <div className="glass-card">
                <div className="glass-card__head">
                  <h2 className="glass-card__title">Closing this week</h2>
                  <span className="pill pill--warn">{closingCount}</span>
                </div>
                <ul className="mini-list">
                  {closingSoon.map((c) => (
                    <li key={c.id}>
                      <Link href={`/consultations/${c.id}/`}>
                        <span className="dept__badge dept__badge--dark">{initials(c.department)}</span>
                        <span className="mini-list__body">
                          <span className="mini-list__title">{c.title}</span>
                          <span className="mini-list__meta">{c.department}</span>
                        </span>
                        <span className="mini-list__days">
                          <strong>{daysLeft(c.closes)}</strong>
                          <span>days</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {phase === "searching" && briefing && (
              <div className="glass-card">
                <h2 className="glass-card__title">Sources being checked</h2>
                <ul className="sources">
                  {briefing.sources.map((s, i) => (
                    <li key={s} className={i < Math.ceil(((stepDone + 1) / 4) * briefing.sources.length) ? "on" : ""}>
                      {s}
                    </li>
                  ))}
                  <li className={stepDone >= 2 ? "on" : ""}>Official Gazette: updates</li>
                </ul>
              </div>
            )}
            {phase === "results" && briefing && (
              <div className="glass-card">
                <h2 className="glass-card__title">How to read this briefing</h2>
                <ul className="legend">
                  <li>
                    <span className="legend__swatch legend__swatch--official" />
                    <span>
                      <strong>From the proposal</strong> is quoted word for word from the official consultation.
                    </span>
                  </li>
                  <li>
                    <span className="legend__swatch legend__swatch--ai" />
                    <span>
                      <strong>Sada&rsquo;s reading</strong> is my interpretation for your situation, not an official
                      statement.
                    </span>
                  </li>
                  <li>
                    <span className="legend__swatch" />
                    <span>Nothing here is saved to an account.</span>
                  </li>
                </ul>
              </div>
            )}
          </aside>
        </div>

        {!active && (
          <div className="wrap">
            <dl className="stats">
              <div>
                <dt>Open consultations</dt>
                <dd>{open.length}</dd>
              </div>
              <div>
                <dt>Closing this week</dt>
                <dd>{closingCount}</dd>
              </div>
              <div>
                <dt>Responses so far</dt>
                <dd>{fmt(totalResponses)}</dd>
              </div>
              <div>
                <dt>Decisions published this year</dt>
                <dd>{OUTCOMES.length}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {/* ---------------- RESULTS (light zone) ---------------- */}
      {phase === "results" && briefing && (
        <div className="results-zone">
          <div className="wrap">
            <div className="results__head">
              <h2 className="results__title" ref={headingRef} tabIndex={-1}>
                {briefing.findings.length === 0
                  ? "I didn't find an open consultation that matches."
                  : `${briefing.findings.length} consultation${briefing.findings.length === 1 ? "" : "s"} may affect ${subject}`}
              </h2>
              {briefing.mode === "keyword" && <p className="results__meta">Matched on your words only, not your situation.</p>}
            </div>

            <div className="findings">
              {briefing.findings.map((f, idx) => {
                const c = getConsultation(f.id)!;
                const left = daysLeft(c.closes);
                const lvl = f.relevance.startsWith("Likely") ? "high" : f.relevance.startsWith("May") ? "mid" : "low";
                return (
                  <article key={f.id} className="finding" style={{ animationDelay: `${idx * 70}ms` }}>
                    <div className="finding__head">
                      <span className={`rel rel--${lvl}`}>
                        <span className="rel__bars" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        {f.relevance}
                      </span>
                      <span className="finding__basis">Matched on: {f.basis}</span>
                    </div>
                    <div className="finding__grid">
                      <div className="finding__main">
                        <h3 className="finding__title">
                          <Link href={`/consultations/${c.id}/?from=briefing`}>{c.title}</Link>
                        </h3>
                        <div className="official">
                          <span className="layer-label">From the proposal</span>
                          {f.quoteRefs.map((r) => (
                            <blockquote key={r}>
                              {paraRef(c, r)} <span className="para-ref">§{r}</span>
                            </blockquote>
                          ))}
                        </div>
                        <div className="reading">
                          <span className="layer-label layer-label--ai">
                            <EchoGlyph size={14} /> Sada&rsquo;s reading · not an official statement
                          </span>
                          <p>{f.reading}</p>
                        </div>
                      </div>
                      <div className="finding__side">
                        <span className="pill pill--open">
                          <span className="pill__dot" /> Open for feedback
                        </span>
                        <p className={`finding__days ${left <= 7 ? "is-soon" : ""}`}>
                          <strong>{left}</strong> days left
                        </p>
                        <p className="finding__close">Closes {shortDate(c.closes)}</p>
                        <EchoTrail current={c.stage} mini />
                        <Link href={`/consultations/${c.id}/?from=briefing`} className="btn btn--primary btn--block">
                          Read &amp; respond
                        </Link>
                        <div className="source-box">
                          <span className="source-box__label">Source</span>
                          <span className="source-box__dept">{c.department}</span>
                          <span className="mono">Consultation {c.id}</span>
                          <span className="muted">Published {shortDate(c.opened)}</span>
                          <button
                            className="link-btn"
                            onClick={(e) => setSource({ id: c.id, refs: f.quoteRefs, trigger: e.currentTarget })}
                          >
                            View source
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {briefing.findings.length === 0 && (
              <div className="empty">
                <p>
                  I checked every open consultation and didn&rsquo;t find one that matches &ldquo;{query}&rdquo;. That
                  doesn&rsquo;t mean nothing affects you. It may be phrased differently, or not open yet.
                </p>
                <div className="prompts prompts--light">
                  <Link className="prompt" href="/consultations/">
                    Browse all open consultations
                  </Link>
                  <button className="prompt" onClick={stop}>
                    Change your question
                  </button>
                </div>
              </div>
            )}

            {briefing.alsoChecked.length > 0 && (
              <div className="also">
                <button className="also__toggle" aria-expanded={showAlso} onClick={() => setShowAlso((v) => !v)}>
                  <span>{showAlso ? "−" : "+"}</span> Also checked: {briefing.alsoChecked.length} consultation
                  {briefing.alsoChecked.length === 1 ? "" : "s"}, probably not relevant
                </button>
                {showAlso && (
                  <ul>
                    {briefing.alsoChecked.map((a) => {
                      const c = getConsultation(a.id)!;
                      return (
                        <li key={a.id}>
                          <Link href={`/consultations/${c.id}/`}>{c.title}</Link>
                          <span className="muted"> · {a.reason}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            <div className="briefing__foot">
              <button className="btn btn--ghost btn--sm" onClick={stop}>
                Change your question
              </button>
              <Link href="/consultations/" className="btn btn--ghost btn--sm">
                Browse without Sada
              </Link>
              <span className="muted small">Was this useful? · Report a problem with this answer</span>
            </div>
          </div>
        </div>
      )}

      {source && (
        <SourcePanel
          c={getConsultation(source.id)!}
          highlight={source.refs}
          onClose={() => {
            source.trigger?.focus();
            setSource(null);
          }}
        />
      )}
    </section>
  );
}
