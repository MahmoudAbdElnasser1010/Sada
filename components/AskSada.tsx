"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { CONSULTATIONS, TODAY, daysLeft, getConsultation, paraRef, shortDate } from "@/lib/data";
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

const FEATURED = ["PT-2030", "SC-2048", "FS-0311"];

type Phase = "idle" | "searching" | "results";

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function AskSada() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  // Editor's picks for the hero: one closing soon, one business, one health. All real, open consultations.
  const featured = FEATURED.map((id) => getConsultation(id)).filter((c): c is NonNullable<typeof c> => !!c && c.stage === 1);

  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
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
    if (!question) {
      inputRef.current?.focus();
      return;
    }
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
                <span className="live-dot" /> {open.length} consultations open, {closingCount} closing this week
              </p>
              <h1 className="hero__title">Understand what&rsquo;s changing. Shape what happens next.</h1>
              <p className="hero__lede">
                Sada is the national platform for public consultation. Ask about your situation and Sada finds the
                proposals that affect you, quoting the official text. Or browse every consultation yourself.
              </p>

              <form className="ask" onSubmit={submit} role="search" aria-labelledby="ask-label">
                <div className="ask__head">
                  <span className="ask__name" id="ask-label">
                    <EchoGlyph size={16} /> Ask Sada
                  </span>
                  <span className="ask__note">Every answer links to the official source</span>
                </div>
                <div className="ask__bar">
                  <label htmlFor="ask-input" className="sr-only">
                    Ask Sada a question in your own words
                  </label>
                  <input
                    id="ask-input"
                    ref={inputRef}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="What would you like to know?"
                    autoComplete="off"
                  />
                  <button className="btn btn--primary composer__go" type="submit">
                    Ask Sada <Icon name="arrow" size={16} stroke={2.2} />
                  </button>
                </div>
                <div className="ask__prompts" aria-label="Example questions">
                  {EXAMPLES.map((ex) => (
                    <button key={ex} type="button" className="ask__prompt" onClick={() => submit(undefined, ex)}>
                      {ex}
                    </button>
                  ))}
                </div>
              </form>

              <nav className="hero__browse" aria-label="Browse without Sada">
                <span className="hero__browse-lead">Prefer to look yourself?</span>
                <Link href="/consultations/" className="hero__browse-link">
                  <Icon name="doc" size={16} /> Browse consultations
                </Link>
                <Link href="/topics/" className="hero__browse-link">
                  <Icon name="grid" size={16} /> Explore topics
                </Link>
                <Link href="/outcomes/" className="hero__browse-link">
                  <Icon name="check" size={16} /> View recent decisions
                </Link>
              </nav>
            </div>

            <div className="shaping" aria-labelledby="shaping-title">
              <div className="shaping__head">
                <h2 id="shaping-title" className="shaping__title">
                  The decisions shaping tomorrow
                </h2>
                <span className="shaping__date">Updated {shortDate(TODAY)}</span>
              </div>
              <ul className="shaping__list">
                {featured.map((c) => {
                  const left = daysLeft(c.closes);
                  const soon = left <= 7;
                  return (
                    <li key={c.id}>
                      <Link href={`/consultations/${c.id}/`} className="shaping__item">
                        <span className="shaping__meta">
                          <span className="shaping__topic">
                            <Icon name={c.topic} size={14} /> {c.topic}
                          </span>
                          <span className="shaping__dept">{c.department}</span>
                        </span>
                        <span className="shaping__name">{c.title}</span>
                        <span className="shaping__summary">{c.summary}</span>
                        <span className={`shaping__status ${soon ? "is-soon" : ""}`}>
                          <span className="shaping__dot" aria-hidden="true" />
                          {soon
                            ? `Closes in ${left} ${left === 1 ? "day" : "days"}`
                            : `Open for input, closes ${shortDate(c.closes)}`}
                        </span>
                        <span className="shaping__go" aria-hidden="true">
                          <Icon name="arrow" size={18} stroke={2} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link href="/consultations/" className="shaping__all">
                See all {open.length} open consultations
              </Link>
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
