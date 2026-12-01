"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { CONSULTATIONS, daysLeft, getConsultation, paraRef, shortDate } from "@/lib/data";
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
import { EchoGlyph, EchoTrail } from "./Echo";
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

  const router = useRouter();
  const [mode, setMode] = useState<"ask" | "search">("ask");
  const [kw, setKw] = useState("");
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

  const closingCount = open.filter((c) => daysLeft(c.closes) <= 7).length;

  function keywordSearch(e: FormEvent) {
    e.preventDefault();
    router.push(`/consultations/${kw.trim() ? `?q=${encodeURIComponent(kw.trim())}` : ""}`);
  }

  return (
    <section ref={regionRef} className="hero-zone" id="ask" aria-label="Find consultations">
      <div className={`hero ${active ? "hero--briefing" : ""}`}>
        <div className="hero__pattern" aria-hidden="true" />
        <div className="wrap hero__grid">
          {/* ---------------- LEFT ---------------- */}
          <div className="hero__main">
            {!active && (
              <>
                <p className="hero__kicker">
                  <span className="live-dot" /> {open.length} consultations open · {closingCount} close this week
                </p>
                <h1 className="display">See what&rsquo;s being decided. Have your say.</h1>
                <p className="hero__lede">
                  Read government proposals in plain language, find the ones that affect you, and respond before they close.
                </p>

                <div className="finder">
                  <div className="finder__tabs" role="tablist" aria-label="How do you want to find consultations?">
                    <button
                      role="tab"
                      aria-selected={mode === "ask"}
                      className={`finder__tab ${mode === "ask" ? "is-on" : ""}`}
                      onClick={() => setMode("ask")}
                    >
                      <EchoGlyph size={15} /> Ask Sada
                    </button>
                    <button
                      role="tab"
                      aria-selected={mode === "search"}
                      className={`finder__tab ${mode === "search" ? "is-on" : ""}`}
                      onClick={() => setMode("search")}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                      Search by keyword
                    </button>
                  </div>

                  {mode === "ask" ? (
                    <form className={`composer ${focused ? "composer--focus" : ""}`} onSubmit={submit} role="search">
                      <label htmlFor="ask-input" className="sr-only">
                        Ask Sada a question in your own words
                      </label>
                      <div className="composer__row">
                        <input
                          id="ask-input"
                          value={q}
                          onChange={(e) => setQ(e.target.value)}
                          onFocus={() => setFocused(true)}
                          onBlur={() => setTimeout(() => setFocused(false), 150)}
                          placeholder="Describe your situation, e.g. Is anything being decided that affects my café?"
                          autoComplete="off"
                        />
                        <button className="btn btn--gold composer__go" type="submit" disabled={!q.trim()}>
                          Ask
                        </button>
                      </div>
                      <p className="composer__note">
                        Sada&rsquo;s assistant reads only published consultations. Answers can be wrong; each one links to its
                        official source.
                      </p>
                    </form>
                  ) : (
                    <form className="composer" onSubmit={keywordSearch} role="search">
                      <label htmlFor="kw-input" className="sr-only">
                        Search consultations by keyword
                      </label>
                      <div className="composer__row">
                        <input
                          id="kw-input"
                          value={kw}
                          onChange={(e) => setKw(e.target.value)}
                          placeholder="Keyword or reference, e.g. licence, bus, SC-2048"
                          autoComplete="off"
                        />
                        <button className="btn btn--gold composer__go" type="submit">
                          Search
                        </button>
                      </div>
                      <p className="composer__note">Searches titles, summaries and reference numbers. No AI involved.</p>
                    </form>
                  )}
                  {mode === "ask" && (
                    <div className="prompts" aria-label="Example questions">
                      <span className="prompts__lead">Examples:</span>
                      {EXAMPLES.map((ex) => (
                        <button key={ex} type="button" className="prompt" onClick={() => submit(undefined, ex)}>
                          {ex}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {active && (
              <div className="briefing">
                <div className="briefing__top">
                  <span className="hero__kicker">
                    <EchoGlyph size={14} /> Sada briefing
                  </span>
                  <button className="btn btn--outline-light btn--sm" onClick={close}>
                    Close briefing
                  </button>
                </div>
                <h1 className="briefing__q" tabIndex={-1}>
                  &ldquo;{query}&rdquo;
                </h1>

                <div className="context">
                  <p className="context__label">How Sada understood your question</p>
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
                  <p className="context__note">Used for this search only and not saved. Remove anything that&rsquo;s wrong.</p>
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
                    {briefing.updatesChecked} government updates on {shortDate("2026-12-01")}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ---------------- RIGHT ---------------- */}
          <aside className="hero__side">
            {!active && (
              <div className="side-card">
                <div className="side-card__head">
                  <h2 className="side-card__title">Closing this week</h2>
                  <Link href="/consultations/?closing=1" className="link-strong small">
                    View all
                  </Link>
                </div>
                <ul className="mini-list">
                  {closingSoon.map((c) => (
                    <li key={c.id}>
                      <Link href={`/consultations/${c.id}/`}>
                        <span className="mini-list__body">
                          <span className="mini-list__title">{c.title}</span>
                          <span className="mini-list__meta">
                            {c.department} · <span className="mono">{c.id}</span>
                          </span>
                        </span>
                        <span className="mini-list__days">
                          <strong>{daysLeft(c.closes)}</strong>
                          <span>days left</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {phase === "searching" && briefing && (
              <div className="side-card side-card--dark">
                <h2 className="side-card__title">Sources being checked</h2>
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
              <div className="side-card side-card--dark">
                <h2 className="side-card__title">How to read this briefing</h2>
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
                      <strong>Sada&rsquo;s reading</strong> is the assistant&rsquo;s interpretation for your situation. It
                      is not an official statement.
                    </span>
                  </li>
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* ---------------- RESULTS ---------------- */}
      {phase === "results" && briefing && (
        <div className="results-zone">
          <div className="wrap">
            <div className="results__head">
              <h2 className="results__title" ref={headingRef} tabIndex={-1}>
                {briefing.findings.length === 0
                  ? "No open consultation matches your question"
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
                    <div className="finding__grid">
                      <div className="finding__main">
                        <div className="finding__head">
                          <span className={`rel rel--${lvl}`}>{f.relevance}</span>
                          <span className="finding__basis">Matched on: {f.basis}</span>
                        </div>
                        <p className="finding__dept">
                          {c.department} · <span className="mono">{c.id}</span>
                        </p>
                        <h3 className="finding__title">
                          <Link href={`/consultations/${c.id}/?from=briefing`}>{c.title}</Link>
                        </h3>
                        <div className="layers">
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
                      </div>
                      <div className="finding__side">
                        <dl className="facts">
                          <div>
                            <dt>Status</dt>
                            <dd>
                              <span className="status">
                                <span className="status__dot" /> Open for feedback
                              </span>
                            </dd>
                          </div>
                          <div>
                            <dt>Closes</dt>
                            <dd>
                              {shortDate(c.closes)}{" "}
                              <span className={left <= 7 ? "days days--soon" : "days"}>{left} days left</span>
                            </dd>
                          </div>
                          <div>
                            <dt>Source</dt>
                            <dd>
                              {c.department}, consultation {c.id}
                              <br />
                              <button
                                className="link-btn"
                                onClick={(e) => setSource({ id: c.id, refs: f.quoteRefs, trigger: e.currentTarget })}
                              >
                                View source
                              </button>
                            </dd>
                          </div>
                        </dl>
                        <Link href={`/consultations/${c.id}/?from=briefing`} className="btn btn--primary btn--block">
                          Read &amp; respond
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {briefing.findings.length === 0 && (
              <div className="empty">
                <p>
                  Sada checked every open consultation and didn&rsquo;t find one that matches &ldquo;{query}&rdquo;. That
                  doesn&rsquo;t mean nothing affects you: it may be phrased differently, or not open yet.
                </p>
                <div className="prompts prompts--light">
                  <Link className="prompt" href="/consultations/">
                    Browse all open consultations
                  </Link>
                  <Link className="prompt" href="/topics/">
                    Browse by topic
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
