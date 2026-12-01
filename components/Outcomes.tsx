import { Outcome, fmt } from "@/lib/data";
import { EchoTrail } from "./Echo";

export const Arrow = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const verdictClass = (v: Outcome["verdict"]) =>
  v === "Changed" ? "changed" : v === "Partly changed" ? "partly" : "not";

export function Verdict({ v }: { v: Outcome["verdict"] }) {
  return (
    <span className={`verdict verdict--${verdictClass(v)}`}>
      {v === "Not changed" ? "Not changed · reasons published" : v}
    </span>
  );
}

export function OutcomeFeature({ o }: { o: Outcome }) {
  return (
    <article className="outcome">
      <div className="outcome__head">
        <div>
          <p className="outcome__dept">
            {o.department} · <span className="mono">{o.id}</span>
          </p>
          <h3 className="outcome__title">{o.title}</h3>
        </div>
        <Verdict v={o.verdict} />
      </div>
      <div className="flow">
        <div className="flow__card">
          <span className="flow__label">1 · Proposed, {o.proposedDate}</span>
          <p className="flow__big">Monthly</p>
          <p className="flow__text">{o.proposed}</p>
        </div>
        <div className="flow__arrow">
          <Arrow />
        </div>
        <div className="flow__card">
          <span className="flow__label">2 · What people said</span>
          <p className="flow__big">{fmt(o.responses)}</p>
          <p className="flow__text">responses. {o.said}</p>
          {o.themes && (
            <details className="themes">
              <summary>Top themes</summary>
              <ul>
                {o.themes.map((t) => (
                  <li key={t.theme}>
                    <span>{t.theme}</span> <span className="mono">{fmt(t.count)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
        <div className="flow__arrow">
          <Arrow />
        </div>
        <div className="flow__card flow__card--result">
          <span className="flow__label">3 · What changed, {o.decidedDate}</span>
          <p className="flow__big">Quarterly</p>
          <p className="flow__text">{o.decided}</p>
        </div>
      </div>
      <div className="outcome__trail">
        <EchoTrail current={3} dates={["Mar 2026", "Apr 2026", "Jun 2026", "Sep 2026", "From Jan 2027"]} />
      </div>
      {o.notAdopted && (
        <div className="outcome__foot">
          <p className="outcome__not">
            <strong>Not adopted:</strong> {o.notAdopted}
          </p>
          <span className="link-strong">Read the government response (PDF, 14 pages)</span>
        </div>
      )}
    </article>
  );
}

export function OutcomeCard({ o }: { o: Outcome }) {
  return (
    <li className="ledger__card">
      <Verdict v={o.verdict} />
      <h3 className="ledger__title">{o.title}</h3>
      <p className="ledger__meta">
        {o.department} · {fmt(o.responses)} responses · decided {o.decidedDate}
      </p>
      <dl className="ledger__dl">
        <dt>Proposed</dt>
        <dd>{o.proposed}</dd>
        <dt>What people said</dt>
        <dd>{o.said}</dd>
        <dt>Decided</dt>
        <dd>{o.decided}</dd>
      </dl>
    </li>
  );
}
