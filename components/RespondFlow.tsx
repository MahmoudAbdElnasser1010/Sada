"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { getConsultation, longDate, shortDate } from "@/lib/data";
import { Briefing } from "@/lib/sada";
import { loadBriefing, saveResponse } from "@/lib/store";
import { EchoGlyph, EchoTrail } from "./Echo";

const VIEWS = ["Support", "Partly support", "Oppose", "Not sure yet"] as const;
const PUBLISH = [
  { id: "anon", label: "Publish my response without my name", hint: "Recommended. Your words appear in the public record; your name doesn't." },
  { id: "named", label: "Publish my response with my name", hint: "" },
  { id: "private", label: "Don't publish it, use it only for analysis", hint: "" },
] as const;

type Step = "form" | "review" | "done";

export function RespondFlow({ id }: { id: string }) {
  const c = getConsultation(id)!;
  const [step, setStep] = useState<Step>("form");
  const [view, setView] = useState("");
  const [reason, setReason] = useState("");
  const [more, setMore] = useState("");
  const [role, setRole] = useState("");
  const [roleOptions, setRoleOptions] = useState<string[]>(["Business owner", "Employee", "Customer or resident", "Other"]);
  const [suggestedRole, setSuggestedRole] = useState("");
  const [publish, setPublish] = useState<string>("anon");
  const [errors, setErrors] = useState<{ view?: string; reason?: string }>({});
  const [ref, setRef] = useState("");
  const [follow, setFollow] = useState(true);
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLHeadingElement>(null);
  const dirty = !!(view || reason || more);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const raise = p.get("raise");
    if (raise) setMore(`I'd like the Ministry to clarify: ${raise}`);
    const b = loadBriefing();
    if (b) {
      setBriefing(b);
      if (b.chips.some((x) => x.id === "food")) {
        setSuggestedRole("Owner of a food business");
        setRoleOptions(["Owner of a food business", "Business owner (other)", "Employee", "Customer or resident", "Other"]);
      }
    }
  }, []);

  useEffect(() => {
    if (step !== "form" || !dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [step, dirty]);

  useEffect(() => {
    topRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [step]);

  function toReview(e: FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!view) errs.view = "Choose your overall view, or “Not sure yet”.";
    if (reason.trim().length < 10) errs.reason = "Tell the Ministry the main reason for your view, in at least a sentence.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    setStep("review");
  }

  function submit() {
    const r = `${c.id}-R-${118204 + (c.id.charCodeAt(0) % 7)}`;
    setRef(r);
    saveResponse({ id: c.id, ref: r, view, at: new Date().toISOString() });
    setStep("done");
  }

  const stepIdx = step === "form" ? 0 : step === "review" ? 1 : 2;
  const others = briefing?.findings.filter((f) => f.id !== c.id) ?? [];

  return (
    <div className="wrap page respond">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span>/</span> <Link href={`/consultations/${c.id}/`}>{c.title}</Link> <span>/</span>{" "}
        <span>Have your say</span>
      </nav>

      {step !== "done" && (
        <div className="respond__head">
          <p className="eyebrow">
            {c.department} · <span className="mono">{c.id}</span>
          </p>
          <h1 className="h2" ref={topRef} tabIndex={-1}>
            {step === "form" ? "Have your say on " : "Check your response to "}
            {c.title}
          </h1>
          <ol className="steps" aria-label="Progress">
            {["Your response", "Review", "Done"].map((s, i) => (
              <li key={s} className={i < stepIdx ? "is-done" : i === stepIdx ? "is-on" : ""} aria-current={i === stepIdx ? "step" : undefined}>
                {s}
              </li>
            ))}
          </ol>
          <p className="ai-off">
            <EchoGlyph size={14} /> Sada&rsquo;s assistant is off while you write. Your response should be in your own words.
          </p>
        </div>
      )}

      {step === "form" && (
        <form className="form" onSubmit={toReview} noValidate>
          {(errors.view || errors.reason) && (
            <div className="error-summary" ref={summaryRef} tabIndex={-1} role="alert">
              <p>
                <strong>
                  {errors.view && errors.reason ? "Two things to fix" : "One thing to fix"} before you continue
                </strong>
              </p>
              <ul>
                {errors.view && (
                  <li>
                    <a href="#q-view">{errors.view}</a>
                  </li>
                )}
                {errors.reason && (
                  <li>
                    <a href="#q-reason">{errors.reason}</a>
                  </li>
                )}
              </ul>
            </div>
          )}

          <fieldset className={`q ${errors.view ? "q--error" : ""}`} id="q-view">
            <legend className="q__title">
              <span className="q__no">1</span> What is your overall view of this proposal?
            </legend>
            {errors.view && <p className="q__error">{errors.view}</p>}
            <div className="segmented">
              {VIEWS.map((v) => (
                <label key={v} className={`segmented__opt ${view === v ? "is-on" : ""}`}>
                  <input
                    type="radio"
                    name="view"
                    value={v}
                    checked={view === v}
                    onChange={() => {
                      setView(v);
                      setErrors((e) => ({ ...e, view: undefined }));
                    }}
                  />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>

          <div className={`q ${errors.reason ? "q--error" : ""}`}>
            <label className="q__title" htmlFor="q-reason">
              <span className="q__no">2</span> What is the main reason for your view?
            </label>
            <p className="q__hint">Specific examples help the Ministry most, such as how this would affect your time, costs or staff.</p>
            {errors.reason && <p className="q__error">{errors.reason}</p>}
            <textarea
              id="q-reason"
              rows={6}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.trim().length >= 10) setErrors((x) => ({ ...x, reason: undefined }));
              }}
            />
            <p className="q__count">
              {reason.trim() ? reason.trim().split(/\s+/).length : 0} words · most responses are 50 to 300 words
            </p>
          </div>

          <div className="q">
            <label className="q__title" htmlFor="q-more">
              <span className="q__no">3</span> Anything else the Ministry should consider? <span className="optional">Optional</span>
            </label>
            <textarea id="q-more" rows={4} value={more} onChange={(e) => setMore(e.target.value)} />
          </div>

          <fieldset className="q">
            <legend className="q__title">
              <span className="q__no">4</span> Are you responding as… <span className="optional">Optional</span>
            </legend>
            {suggestedRole && !role && (
              <p className="suggest">
                From your briefing: <strong>{suggestedRole}</strong>.{" "}
                <button type="button" className="link-btn" onClick={() => setRole(suggestedRole)}>
                  Use this
                </button>
              </p>
            )}
            <div className="radios">
              {roleOptions.map((r) => (
                <label key={r} className="check">
                  <input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} /> {r}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="q">
            <legend className="q__title">
              <span className="q__no">5</span> How should your response be published?
            </legend>
            <div className="radios">
              {PUBLISH.map((p) => (
                <label key={p.id} className="check check--stack">
                  <input type="radio" name="publish" checked={publish === p.id} onChange={() => setPublish(p.id)} />
                  <span>
                    {p.label}
                    {p.hint && <span className="q__hint">{p.hint}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form__actions">
            <button type="submit" className="btn btn--primary btn--lg">
              Review response
            </button>
            <Link href={`/consultations/${c.id}/`} className="link-btn">
              Back to proposal
            </Link>
          </div>
        </form>
      )}

      {step === "review" && (
        <div className="form">
          <dl className="review">
            <div>
              <dt>Your view</dt>
              <dd>{view}</dd>
              <button className="link-btn" onClick={() => setStep("form")}>
                Edit
              </button>
            </div>
            <div>
              <dt>Main reason</dt>
              <dd className="pre">{reason}</dd>
              <button className="link-btn" onClick={() => setStep("form")}>
                Edit
              </button>
            </div>
            <div>
              <dt>Anything else</dt>
              <dd className="pre">{more || <span className="muted">Nothing added</span>}</dd>
              <button className="link-btn" onClick={() => setStep("form")}>
                Edit
              </button>
            </div>
            <div>
              <dt>Responding as</dt>
              <dd>{role || <span className="muted">Not given</span>}</dd>
              <button className="link-btn" onClick={() => setStep("form")}>
                Edit
              </button>
            </div>
            <div>
              <dt>Publishing</dt>
              <dd>{PUBLISH.find((p) => p.id === publish)!.label}</dd>
              <button className="link-btn" onClick={() => setStep("form")}>
                Edit
              </button>
            </div>
          </dl>
          <div className="privacy">
            <p>
              <strong>Signed in as Layla Haddad</strong> with National ID <span className="muted">(prototype)</span>. Your ID
              confirms you&rsquo;re one person responding once; it isn&rsquo;t shared with the Ministry&rsquo;s analysts.
            </p>
            <p>You can change your response until {longDate(c.closes)}.</p>
          </div>
          <div className="form__actions">
            <button className="btn btn--primary btn--lg" onClick={submit}>
              Submit response
            </button>
            <button className="link-btn" onClick={() => setStep("form")}>
              Change something
            </button>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="receipt">
          <div className="receipt__mark" aria-hidden="true">
            <span className="ripple" />
            <EchoGlyph size={40} />
          </div>
          <h1 className="h1" ref={topRef} tabIndex={-1}>
            Your response has been recorded.
          </h1>
          <p className="lede">
            It will be read and analysed with all other responses to this consultation. The {c.department} will publish
            what it heard and what it decided, including where it didn&rsquo;t follow public input and why.
          </p>
          <dl className="meta-table receipt__meta">
            <dt>Consultation</dt>
            <dd>{c.title}</dd>
            <dt>Reference</dt>
            <dd className="mono">{ref}</dd>
            <dt>Your view</dt>
            <dd>{view}</dd>
            <dt>Submitted</dt>
            <dd>{shortDate("2026-12-01")}</dd>
          </dl>

          <h2 className="h4">What happens next</h2>
          <EchoTrail
            current={c.stage}
            dates={[undefined, `You are here · closes ${shortDate(c.closes)}`, "Responses reviewed", `Expected ${c.responseExpected}`, undefined]}
          />

          <label className="toggle">
            <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
            <span className="toggle__ui" />
            Tell me when the government publishes its response (email)
          </label>

          <div className="form__actions">
            {briefing ? (
              <Link href={`/?q=${encodeURIComponent(briefing.query)}`} className="btn btn--primary">
                Back to your briefing
              </Link>
            ) : (
              <Link href="/" className="btn btn--primary">
                Back to Sada
              </Link>
            )}
            <button className="btn btn--ghost" onClick={() => window.print()}>
              Download receipt
            </button>
          </div>

          {others.length > 0 && (
            <div className="others">
              <p className="small">
                <strong>{others.length} other consultation{others.length === 1 ? "" : "s"} from your briefing</strong>{" "}
                {others.length === 1 ? "is" : "are"} still open:
              </p>
              <ul>
                {others.map((f) => {
                  const o = getConsultation(f.id)!;
                  return (
                    <li key={f.id}>
                      <Link href={`/consultations/${o.id}/`}>{o.title}</Link>
                      <span className="muted small"> · {f.relevance} · closes {shortDate(o.closes)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
