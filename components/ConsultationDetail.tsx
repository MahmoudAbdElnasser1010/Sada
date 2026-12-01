"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { STAGES, daysLeft, fmt, getConsultation, longDate, shortDate } from "@/lib/data";
import { Finding, ProposalAnswer, askProposal } from "@/lib/sada";
import { loadBriefing, loadResponses } from "@/lib/store";
import { EchoGlyph, EchoTrail } from "./Echo";

export function ConsultationDetail({ id }: { id: string }) {
  const c = getConsultation(id)!;
  const left = daysLeft(c.closes);
  const [finding, setFinding] = useState<Finding | null>(null);
  const [briefQuery, setBriefQuery] = useState("");
  const [briefSubject, setBriefSubject] = useState("");
  const [responded, setResponded] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState<ProposalAnswer | null>(null);
  const [thinking, setThinking] = useState(false);
  const [activeSec, setActiveSec] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const b = loadBriefing();
    const f = b?.findings.find((x) => x.id === c.id);
    if (b && f) {
      setFinding(f);
      setBriefQuery(b.query);
      setBriefSubject(b.subject);
    }
    const r = loadResponses().find((x) => x.id === c.id);
    if (r) setResponded(r.ref);
  }, [c.id]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-sec]"));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActiveSec(Number((vis[0].target as HTMLElement).dataset.sec));
      },
      { rootMargin: "-80px 0px -60% 0px" }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  function ask(e?: FormEvent, text?: string) {
    e?.preventDefault();
    const qn = (text ?? question).trim();
    if (!qn) return;
    setAsked(qn);
    setQuestion("");
    setAnswer(null);
    setThinking(true);
    window.setTimeout(() => {
      setAnswer(askProposal(c, qn));
      setThinking(false);
      window.setTimeout(() => {
        const a = answerRef.current;
        const rail = a?.closest(".doc__rail") as HTMLElement | null;
        if (a && rail && rail.scrollHeight > rail.clientHeight)
          rail.scrollTo({ top: a.offsetTop - rail.offsetTop - 8, behavior: "smooth" });
      }, 50);
    }, 900);
  }

  function goTo(ref: string) {
    const el = document.getElementById(`p-${ref.replace(".", "-")}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlash(ref);
    window.setTimeout(() => setFlash(null), 2400);
  }

  const examples =
    c.id === "SC-2048"
      ? ["Will my café definitely have to increase its prices?", "Who does this apply to?", "When would it start?"]
      : ["Who does this apply to?", "When would it start?"];

  const respondHref = (extra = "") => `/consultations/${c.id}/respond/${extra}`;

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span>/</span> <Link href="/consultations/">Consultations</Link> <span>/</span>{" "}
        <span className="mono">{c.id}</span>
      </nav>

      <header className="doc-head">
        <p className="doc-head__meta">
          <span>{c.department}</span>
          <span className="tag">{c.id}</span>
          <span className="tag">{c.topic}</span>
        </p>
        <h1 className="h1 doc-head__title">{c.title}</h1>
        <p className="lede">{c.summary}</p>
        <EchoTrail
          current={c.stage}
          dates={[undefined, `${shortDate(c.opened)} – ${shortDate(c.closes)}`, undefined, `Expected ${c.responseExpected}`, undefined]}
        />
      </header>

      <section className="glance" aria-labelledby="glance-title">
        <h2 id="glance-title" className="glance__title">
          At a glance
        </h2>
        <dl className="glance__grid">
          <div>
            <dt>What&rsquo;s proposed</dt>
            <dd>{c.sections[0].paras[0]}</dd>
            <a href="#sec-1" className="glance__link">
              Read section 1
            </a>
          </div>
          <div>
            <dt>Who may be affected</dt>
            <dd>{c.sections.find((s) => s.title === "Who may be affected")?.paras[0]}</dd>
            <a href="#sec-3" className="glance__link">
              Read section 3
            </a>
          </div>
          <div>
            <dt>Deadline</dt>
            <dd>
              {longDate(c.closes)}
              <br />
              <span className={left <= 7 ? "oxide" : "muted"}>{left} days left</span>
            </dd>
          </div>
          <div>
            <dt>How to respond</dt>
            <dd>Online form, about 5 minutes. Sign in with National ID to submit.</dd>
            {!responded && (
              <Link href={respondHref()} className="glance__link">
                Have your say
              </Link>
            )}
          </div>
        </dl>
      </section>

      <div className="doc">
        {/* ---------- index ---------- */}
        <nav className="doc__index" aria-label="On this page">
          <p className="eyebrow">On this page</p>
          <ol>
            <li className={activeSec === 0 ? "is-on" : ""}>
              <a href="#in-short">In short</a>
            </li>
            {c.sections.map((s) => (
              <li key={s.no} className={activeSec === s.no ? "is-on" : ""}>
                <a href={`#sec-${s.no}`}>{s.title}</a>
              </li>
            ))}
            <li className={activeSec === 98 ? "is-on" : ""}>
              <a href="#documents">Supporting documents</a>
            </li>
            <li className={activeSec === 99 ? "is-on" : ""}>
              <a href="#take-part">How to take part</a>
            </li>
          </ol>
        </nav>

        {/* ---------- article ---------- */}
        <article className="doc__body">
          <section id="in-short" data-sec="0" className="in-short">
            <span className="layer-label">In short, from the official summary</span>
            <p>{c.inShort}</p>
          </section>

          {c.sections.map((s) => (
            <section key={s.no} id={`sec-${s.no}`} data-sec={s.no} className="doc-sec">
              <h2 className="h3">
                <span className="sec-no">{s.no}</span> {s.title}
              </h2>
              {s.title === "Key points" ? (
                <ol className="key-points">
                  {s.paras.map((t, i) => (
                    <li
                      key={i}
                      id={`p-${s.no}-${i + 1}`}
                      className={flash === `${s.no}.${i + 1}` ? "flash" : undefined}
                    >
                      {t} <span className="para-ref">§{s.no}.{i + 1}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                s.paras.map((t, i) => (
                  <p key={i} id={`p-${s.no}-${i + 1}`} className={flash === `${s.no}.${i + 1}` ? "flash" : undefined}>
                    {t} <span className="para-ref">§{s.no}.{i + 1}</span>
                  </p>
                ))
              )}
            </section>
          ))}

          <section id="documents" data-sec="98" className="doc-sec">
            <h2 className="h3">Supporting documents</h2>
            <ul className="docs">
              {c.documents.map((d) => (
                <li key={d.name}>
                  <span className="docs__name">{d.name}</span>
                  <span className="muted small">{d.meta}</span>
                  <span className="link-strong small">Download</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="take-part" data-sec="99" className="doc-sec">
            <h2 className="h3">How to take part</h2>
            <p>
              Anyone can respond until {longDate(c.closes)}. You&rsquo;ll need to sign in with National ID to submit.
              Responses are read and analysed by the {c.department}, which will publish what it heard and what it
              decided.
            </p>
            <div className="participation">
              <p className="participation__total">
                <span className="mono">{fmt(c.responses)}</span> responses so far
              </p>
              <p className="small muted">Who has responded (by role, not by view, so no side looks like it&rsquo;s winning)</p>
              <ul className="bars">
                {c.responsesByRole.map((r) => (
                  <li key={r.label}>
                    <span className="bars__label">{r.label}</span>
                    <span className="bars__track">
                      <span className="bars__fill" style={{ width: `${r.share}%` }} />
                    </span>
                    <span className="mono small">{r.share}%</span>
                  </li>
                ))}
              </ul>
            </div>
            {responded ? (
              <p className="notice">You responded to this consultation. Reference <span className="mono">{responded}</span>.</p>
            ) : (
              <Link href={respondHref()} className="btn btn--primary btn--lg">
                Have your say
              </Link>
            )}
          </section>
        </article>

        {/* ---------- rail ---------- */}
        <aside className="doc__rail">
          <div className="status-card">
            <div className="status-line">
              <span className="status-dot" /> {STAGES[c.stage] === "Open" ? "Open for feedback" : STAGES[c.stage]}
            </div>
            <p className="status-card__close">
              Closes <strong>{longDate(c.closes)}</strong>
              <br />
              <span className={left <= 7 ? "oxide" : "muted"}>{left} days left</span>
            </p>
            <p className="small muted">{fmt(c.responses)} responses so far</p>
            {responded ? (
              <p className="small">
                ✓ You responded · <span className="mono">{responded}</span>
              </p>
            ) : (
              <Link href={respondHref()} className="btn btn--primary btn--block btn--lg">
                Have your say
              </Link>
            )}
          </div>

          {finding && (
            <div className="from-briefing">
              <span className="layer-label layer-label--ai">
                <EchoGlyph size={14} /> From your briefing
              </span>
              {asked ? (
                <p className="small">
                  <strong>{finding.relevance}</strong> for {briefSubject}.
                </p>
              ) : (
                <>
                  <p className="small muted">You asked: &ldquo;{briefQuery}&rdquo;</p>
                  <p>
                    <strong>{finding.relevance}.</strong> {finding.reading}
                  </p>
                </>
              )}
              <Link href={`/?q=${encodeURIComponent(briefQuery)}`} className="small link-strong">
                ← Back to briefing
              </Link>
            </div>
          )}

          <div className="ask-rail">
            <form onSubmit={ask}>
              <label htmlFor="ask-p" className="ask-rail__label">
                <EchoGlyph size={14} /> Ask about this proposal
              </label>
              <p className="small muted">Answers come only from this document.</p>
              <div className="ask-rail__row">
                <input
                  id="ask-p"
                  ref={inputRef}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. Who does this apply to?"
                  autoComplete="off"
                />
                <button type="submit" aria-label="Ask" disabled={!question.trim()}>
                  →
                </button>
              </div>
            </form>
            {!asked && (
              <div className="ask-rail__examples">
                {examples.map((x) => (
                  <button key={x} className="prompt prompt--sm" onClick={() => ask(undefined, x)}>
                    {x}
                  </button>
                ))}
              </div>
            )}

            {asked && (
              <div className="answer" aria-live="polite" ref={answerRef}>
                <p className="answer__q">&ldquo;{asked}&rdquo;</p>
                {thinking && <p className="small muted">Reading this proposal…</p>}
                {answer && (
                  <>
                    <h3 className={`answer__head ${answer.kind === "cannot" ? "answer__head--cannot" : ""}`}>
                      {answer.heading}
                    </h3>
                    {answer.body && <p className="small">{answer.body}</p>}
                    {answer.confirms.length > 0 && (
                      <>
                        <p className="answer__sub">{answer.kind === "cannot" ? "What I can confirm" : "From the proposal"}</p>
                        <ul className="confirms">
                          {answer.confirms.map((x) => (
                            <li key={x.ref}>
                              <span>{x.text}</span>{" "}
                              <button className="para-link" onClick={() => goTo(x.ref)}>
                                §{x.ref}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    {answer.notCovered && (
                      <>
                        <p className="answer__sub">What this proposal doesn&rsquo;t cover</p>
                        <ul className="not-covered">
                          {answer.notCovered.map((n) => (
                            <li key={n}>{n}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    <div className="answer__actions">
                      {answer.readSection && (
                        <button className="btn btn--ghost btn--sm" onClick={() => goTo(`${answer.readSection}.1`)}>
                          Read §{answer.readSection}: {c.sections.find((s) => s.no === answer.readSection)?.title}
                        </button>
                      )}
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                          setAsked("");
                          setAnswer(null);
                          inputRef.current?.focus();
                        }}
                      >
                        Ask about another part
                      </button>
                      {answer.kind === "cannot" && !responded && (
                        <Link href={respondHref(`?raise=${encodeURIComponent(asked)}`)} className="btn btn--ghost btn--sm">
                          Raise this in your response
                        </Link>
                      )}
                    </div>
                    <p className="tiny muted">Sada can be wrong. Check the cited paragraphs. Report a problem</p>
                  </>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
