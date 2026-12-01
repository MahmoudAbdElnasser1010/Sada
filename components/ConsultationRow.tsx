import Link from "next/link";
import { Consultation, TODAY, daysLeft, fmt, shortDate } from "@/lib/data";

export function ClosingLabel({ closes }: { closes: string }) {
  const left = daysLeft(closes);
  return (
    <span className={left <= 7 ? "closing closing--soon" : "closing"}>
      {left} days left · closes {shortDate(closes)}
    </span>
  );
}

function elapsed(c: Consultation) {
  const o = Date.parse(c.opened), e = Date.parse(c.closes), t = Date.parse(TODAY);
  return Math.min(100, Math.max(4, ((t - o) / (e - o)) * 100));
}

export function initials(dept: string) {
  return dept
    .replace(/Ministry of /, "")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export function ConsultationRow({ c }: { c: Consultation }) {
  const left = daysLeft(c.closes);
  return (
    <article className="c-card">
      <div className="c-card__top">
        <span className="dept">
          <span className="dept__badge">{initials(c.department)}</span>
          {c.department}
        </span>
        <span className="pill pill--open">
          <span className="pill__dot" /> Open
        </span>
      </div>
      <h3 className="c-card__title">
        <Link href={`/consultations/${c.id}/`} className="stretched">
          {c.title}
        </Link>
      </h3>
      <p className="c-card__summary">{c.summary}</p>
      <div className="c-card__tags">
        <span className="tag">{c.topic}</span>
        <span className="tag tag--mono">{c.id}</span>
      </div>
      <div className="c-card__time">
        <div className="meter" aria-hidden="true">
          <span className={left <= 7 ? "meter__fill meter__fill--soon" : "meter__fill"} style={{ width: `${elapsed(c)}%` }} />
        </div>
        <div className="c-card__foot">
          <ClosingLabel closes={c.closes} />
          <span className="c-card__resp">{fmt(c.responses)} responses</span>
        </div>
      </div>
      <span className="c-card__cta" aria-hidden="true">
        Read &amp; respond
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </article>
  );
}
