"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { CONSULTATIONS, OUTCOMES, TODAY, daysLeft, fmt, getConsultation, paraRef, shortDate } from "@/lib/data";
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
import { EchoGlyph } from "./Echo";
import { Icon } from "./Icons";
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
  const closingWeek = open.filter((c) => daysLeft(c.closes) <= 7).sort((a, b) => daysLeft(a.closes) - daysLeft(b.closes));
  const latest = OUTCOMES[0];
  const elapsedPct = (o: string, e: string) =>
    Math.min(100, Math.max(4, ((Date.parse(TODAY) - Date.parse(o)) / (Date.parse(e) - Date.parse(o))) * 100));

  function keywordSearch(e: FormEvent) {
    e.preventDefault();
    router.push(`/consultations/${kw.trim() ? `?q=${encodeURIComponent(kw.trim())}` : ""}`);
  }

  return (
    <section ref={regionRef} className="hero-zone" id="ask" aria-label="Find consultations">
      <div className={`hero ${active ? "hero--briefing" : ""}`}>
        <svg className="hero__ripple" viewBox="-500 -500 1000 1000" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {[110, 190, 270, 350, 430].map((r, i) => (
            <circle key={r} r={r} fill="none" stroke="#1D5BD8" strokeOpacity={0.09 - i * 0.014} strokeWidth="1" />
          ))}
        </svg>

        {!active && (
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <p className="hero__status">
                <span className="live-dot" /> {open.length} consultations open, {closingCount} close this week
              </p>
              <h1 className="display">See what&rsquo;s being decided. Have your say.</h1>
              <p className="hero__lede">
                Sada is the national platform for public consultation. Read government proposals in plain language, find
                the ones that affect you, and respond before they close.
              </p>

              <div className="search">
                <div className="search__modes" role="tablist" aria-label="Search mode">
                  <button role="tab" aria-selected={mode === "ask"} className={mode === "ask" ? "is-on" : ""} onClick={() => setMode("ask")}>
                    <EchoGlyph size={14} /> Ask Sada
                  </button>
                  <button role="tab" aria-selected={mode === "search"} className={mode === "search" ? "is-on" : ""} onClick={() => setMode("search")}>
                    <Icon name="search" size={14} stroke={2.2} /> Keyword search
                  </button>
                </div>
                {mode === "ask" ? (
                  <form className="search__bar" onSubmit={submit} role="search">
                    <label htmlFor="ask-input" className="sr-only">
                      Ask Sada a question in your own words
                    </label>
                    <input
                      id="ask-input"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setTimeout(() => setFocused(false), 150)}
                      placeholder="Describe your situation, e.g. I run a small café"
                      autoComplete="off"
                    />
                    <button className="btn btn--primary composer__go" type="submit" disabled={!q.trim()}>
                      Ask
                    </button>
                  </form>
                ) : (
                  <form className="search__bar" onSubmit={keywordSearch} role="search">
                    <label htmlFor="kw-input" className="sr-only">
                      Search consultations by keyword
                    </label>
                    <input
                      id="kw-input"
                      value={kw}
                      onChange={(e) => setKw(e.target.value)}
                      placeholder="Keyword or reference, e.g. licence, bus, SC-2048"
                      autoComplete="off"
                    />
                    <button className="btn btn--primary composer__go" type="submit">
                      Search
                    </button>
                  </form>
                )}
                {mode === "ask" ? (
                  <div className="prompts" aria-label="Example questions">
                    <span className="prompts__lead">Try:</span>
                    {EXAMPLES.slice(0, 3).map((ex) => (
                      <button key={ex} type="button" className="prompt" onClick={() => submit(undefined, ex)}>
                        {ex}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="search__note">Searches titles, summaries and reference numbers.</p>
                )}
              </div>

              <div className="hero__ctas">
                <Link href="/consultations/" className="btn btn--dark btn--lg">
                  Browse consultations
                </Link>
                <Link href="/how-it-works/" className="btn btn--ghost btn--lg">
                  How it works
                </Link>
              </div>
            </div>

            <div className="hero__visual">
              <div className="live" aria-labelledby="live-title">
                <div className="live__head">
                  <h2 id="live-title" className="live__title">
                    <span className="live-dot" /> Closing this week
                  </h2>
                  <span className="live__date">Updated {shortDate(TODAY)}</span>
                </div>
                <ul className="live__list">
                  {closingWeek.map((c) => {
                    const left = daysLeft(c.closes);
                    return (
                      <li key={c.id}>
                        <Link href={`/consultations/${c.id}/`} className="live__item">
                          <span className="live__days">
                            <strong>{left}</strong>
                            {left === 1 ? "day" : "days"}
                          </span>
                          <span className="live__body">
                            <span className="live__name">{c.title}</span>
                            <span className="live__meta">
                              {c.department}, {fmt(c.responses)} responses
                            </span>
                            <span className="meter" aria-hidden="true">
                              <span className="meter__fill meter__fill--soon" style={{ width: `${elapsedPct(c.opened, c.closes)}%` }} />
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link href="/outcomes/" className="live__decision">
                  <span className="live__decision-label">Latest decision</span>
                  <span className="live__decision-title">{latest.title}</span>
                  <span className="live__decision-text">
                    {latest.decided} Based on {fmt(latest.responses)} public responses.
                  </span>
                </Link>
                <Link href="/consultations/?closing=1" className="live__all">
                  See everything closing soon
                </Link>
              </div>
            </div>
          </div>
        )}
        {active && (
          <div className="wrap briefing">
            <div className="briefing__top">
              <span className="briefing__label">
                <EchoGlyph size={15} /> Sada briefing
              </span>
              <button className="btn btn--ghost btn--sm" onClick={close}>
                <Icon name="close" size={14} stroke={2.2} /> Close
              </button>
            </div>
            <h1 className="briefing__q" tabIndex={-1}>
              {query}
            </h1>

            <div className="context">
              <span className="context__label">Sada understood:</span>
              {chips.map((c) => (
                <span key={c.id} className="chip chip--context">
                  {c.label}
                  <button aria-label={`Remove ${c.label}`} onClick={() => removeChip(c.id)}>
                    <Icon name="close" size={12} stroke={2.4} />
                  </button>
                </span>
              ))}
              <span className="chip chip--static">Any region</span>
              {details.map((d) => (
                <span key={d} className="chip chip--context">
                  {DETAILS.find((x) => x.id === d)!.label}
                  <button aria-label="Remove detail" onClick={() => toggleDetail(d)}>
                    <Icon name="close" size={12} stroke={2.4} />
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
            <p className="context__note">Used for this search only and never saved. Remove anything that&rsquo;s wrong.</p>

            {phase === "searching" && briefing && (
              <div className="progress" aria-live="polite">
                <div className="progress__head">
                  <h2 className="progress__title">Checking what&rsquo;s being decided</h2>
                  <button className="link-btn" onClick={stop}>
                    Stop
                  </button>
                </div>
                <div className="progress__bar">
                  <span style={{ width: `${(stepDone / 4) * 100}%` }} />
                </div>
                <ol>
                  {briefing.steps.map((s, i) => (
                    <li key={s} className={i < stepDone ? "pstep pstep--done" : i === stepDone ? "pstep pstep--active" : "pstep"}>
                      <span className="pstep__mark" aria-hidden="true">
                        {i < stepDone && <Icon name="check" size={12} stroke={3} />}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
                <div className="sources">
                  <span className="sources__lead">Sources</span>
                  {[...briefing.sources, "Official Gazette"].map((s, i) => (
                    <span key={s} className={`sources__item ${i < Math.ceil(((stepDone + 1) / 4) * (briefing.sources.length + 1)) ? "on" : ""}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {phase === "results" && briefing && (
              <p className="done-line">
                <span className="done-line__tick">
                  <Icon name="check" size={12} stroke={3} />
                </span>
                Checked {briefing.openCount} open consultations and {briefing.updatesChecked} government updates on{" "}
                {shortDate("2026-12-01")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* ---------------- RESULTS ---------------- */}
      {phase === "results" && briefing && (
        <div className="results-zone">
          <div className="wrap results">
            <div className="results__head">
              <h2 className="results__title" ref={headingRef} tabIndex={-1}>
                {briefing.findings.length === 0
                  ? "No open consultation matches your question"
                  : `${briefing.findings.length} consultation${briefing.findings.length === 1 ? "" : "s"} may affect ${subject}`}
              </h2>
              <div className="legend">
                <span className="legend__item">
                  <span className="legend__sw legend__sw--official" /> From the proposal: official text, quoted
                </span>
                <span className="legend__item">
                  <span className="legend__sw legend__sw--ai" /> Sada&rsquo;s reading: interpretation, not official
                </span>
              </div>
              {briefing.mode === "keyword" && <p className="results__meta">Matched on your words only, not your situation.</p>}
            </div>

            <div className="findings">
              {briefing.findings.map((f, idx) => {
                const c = getConsultation(f.id)!;
                const left = daysLeft(c.closes);
                const lvl = f.relevance.startsWith("Likely") ? "high" : f.relevance.startsWith("May") ? "mid" : "low";
                return (
                  <article key={f.id} className="finding" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className="finding__head">
                      <span className={`rel rel--${lvl}`}>{f.relevance}</span>
                      <span className="finding__basis">Matched on {f.basis}</span>
                    </div>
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
                          <EchoGlyph size={13} /> Sada&rsquo;s reading
                        </span>
                        <p>{f.reading}</p>
                      </div>
                    </div>
                    <div className="finding__foot">
                      <span className="finding__meta">
                        <span className="status">
                          <span className="status__dot" /> Open
                        </span>
                        <span className={left <= 7 ? "days days--soon" : "days"}>
                          {left} days left, closes {shortDate(c.closes)}
                        </span>
                        <span className="finding__src">
                          Source: {c.department}, {c.id}{" "}
                          <button className="link-btn" onClick={(e) => setSource({ id: c.id, refs: f.quoteRefs, trigger: e.currentTarget })}>
                            View source
                          </button>
                        </span>
                      </span>
                      <Link href={`/consultations/${c.id}/?from=briefing`} className="btn btn--primary">
                        Read and respond
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {briefing.findings.length === 0 && (
              <div className="empty">
                <p>
                  Sada checked every open consultation and didn&rsquo;t find one that matches. It may be phrased differently,
                  or not open yet.
                </p>
                <div className="empty__actions">
                  <Link className="btn btn--primary" href="/consultations/">
                    Browse open consultations
                  </Link>
                  <button className="btn btn--ghost" onClick={stop}>
                    Change your question
                  </button>
                </div>
              </div>
            )}

            {briefing.alsoChecked.length > 0 && (
              <div className="also">
                <button className="also__toggle" aria-expanded={showAlso} onClick={() => setShowAlso((v) => !v)}>
                  {showAlso ? "Hide" : "Show"} {briefing.alsoChecked.length} more that Sada checked and ruled out
                </button>
                {showAlso && (
                  <ul>
                    {briefing.alsoChecked.map((a) => {
                      const c = getConsultation(a.id)!;
                      return (
                        <li key={a.id}>
                          <Link href={`/consultations/${c.id}/`}>{c.title}</Link>
                          <span className="muted"> {a.reason}</span>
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
              <span className="muted small">Something wrong with this answer? Report it</span>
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
