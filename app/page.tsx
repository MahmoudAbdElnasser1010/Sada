import Link from "next/link";
import { AskSada } from "@/components/AskSada";
import { EchoGlyph, EchoTrail } from "@/components/Echo";
import { OpenConsultations } from "@/components/OpenConsultations";
import { initials } from "@/components/ConsultationRow";
import { CONSULTATIONS, DEPARTMENTS, OUTCOMES, STAGES, TOPICS, fmt } from "@/lib/data";

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function Home() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const [featured, ...ledger] = OUTCOMES;

  return (
    <>
      <AskSada />

      <OpenConsultations />

      {/* ---------- Browse index ---------- */}
      <section className="section section--tint" id="browse" aria-labelledby="browse-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">Browse</p>
              <h2 id="browse-title" className="h2">
                By topic or department
              </h2>
            </div>
          </div>
          <div className="topic-grid">
            {TOPICS.map((t) => {
              const n = open.filter((c) => c.topic === t).length;
              return (
                <Link key={t} href={`/consultations/?topic=${encodeURIComponent(t)}`} className="topic-tile">
                  <span className="topic-tile__name">{t}</span>
                  <span className="topic-tile__count">
                    {n} open <Arrow />
                  </span>
                </Link>
              );
            })}
          </div>
          <h3 className="subhead">Departments</h3>
          <div className="dept-list">
            {DEPARTMENTS.map((d) => (
              <Link key={d} href={`/consultations/?dept=${encodeURIComponent(d)}`} className="dept-chip">
                <span className="dept__badge">{initials(d)}</span>
                {d}
                <span className="dept-chip__n">{open.filter((c) => c.department === d).length}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Outcomes ---------- */}
      <section className="section section--dark" id="outcomes" aria-labelledby="out-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline overline--mint">What changed</p>
              <h2 id="out-title" className="h2">
                Your input, on the record
              </h2>
              <p className="lede lede--dark">
                What the government proposed, what people said, and what was decided, including when proposals
                didn&rsquo;t change.
              </p>
            </div>
            <span className="link-light">See all outcomes →</span>
          </div>

          <article className="outcome">
            <div className="outcome__head">
              <div>
                <span className="outcome__dept">
                  {featured.department} · <span className="mono">{featured.id}</span>
                </span>
                <h3 className="outcome__title">{featured.title}</h3>
              </div>
              <span className="verdict verdict--changed">✓ {featured.verdict}</span>
            </div>
            <div className="flow">
              <div className="flow__card">
                <span className="flow__label">Proposed · {featured.proposedDate}</span>
                <p className="flow__big">Monthly</p>
                <p className="flow__text">{featured.proposed}</p>
              </div>
              <div className="flow__arrow" aria-hidden="true">
                <Arrow />
              </div>
              <div className="flow__card">
                <span className="flow__label">What people said</span>
                <p className="flow__big">{fmt(featured.responses)}</p>
                <p className="flow__text">responses. {featured.said}</p>
                <details className="themes">
                  <summary>Top themes</summary>
                  <ul>
                    {featured.themes!.map((t) => (
                      <li key={t.theme}>
                        <span>{t.theme}</span> <span className="mono">{fmt(t.count)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
              <div className="flow__arrow" aria-hidden="true">
                <Arrow />
              </div>
              <div className="flow__card flow__card--result">
                <span className="flow__label">What changed · {featured.decidedDate}</span>
                <p className="flow__big">Quarterly</p>
                <p className="flow__text">{featured.decided}</p>
              </div>
            </div>
            <div className="outcome__trail">
              <EchoTrail current={3} dates={["Mar 2026", "Apr 2026", "Jun 2026", "Sep 2026", "From Jan 2027"]} />
            </div>
            <div className="outcome__foot">
              <p className="outcome__not">
                <strong>Not adopted:</strong> {featured.notAdopted}
              </p>
              <span className="link-light">Read the government response (PDF, 14 pages)</span>
            </div>
          </article>

          <ul className="ledger" aria-label="Recent outcomes">
            {ledger.map((o) => (
              <li key={o.id} className="ledger__card">
                <span
                  className={`verdict verdict--${
                    o.verdict === "Changed" ? "changed" : o.verdict === "Partly changed" ? "partly" : "not"
                  }`}
                >
                  {o.verdict === "Not changed" ? "Not changed · reasons published" : o.verdict}
                </span>
                <h3 className="ledger__title">{o.title}</h3>
                <p className="ledger__meta">
                  {o.department} · {fmt(o.responses)} responses · {o.decidedDate}
                </p>
                <dl className="ledger__dl">
                  <dt>Proposed</dt>
                  <dd>{o.proposed}</dd>
                  <dt>Decided</dt>
                  <dd>{o.decided}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How Sada works ---------- */}
      <section className="section" id="how" aria-labelledby="how-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">How Sada works</p>
              <h2 id="how-title" className="h2">
                What happens to what you say
              </h2>
            </div>
          </div>
          <div className="how">
            <div className="how__card">
              <span className="how__icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 12h4l3-8 4 16 3-8h2" />
                </svg>
              </span>
              <h3 className="h4">Every consultation closes the loop</h3>
              <ol className="how__stages">
                {STAGES.map((s, i) => (
                  <li key={s}>
                    <span className="how__n">{i + 1}</span> {s}
                  </li>
                ))}
              </ol>
            </div>
            <div className="how__card">
              <span className="how__icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              <h3 className="h4">Your data stays yours</h3>
              <p>Browse and ask without an account. You sign in with National ID only to submit a response.</p>
              <p>Responses are published without your name unless you choose otherwise.</p>
            </div>
            <div className="how__card how__card--ai">
              <span className="how__icon how__icon--ai">
                <EchoGlyph size={20} />
              </span>
              <h3 className="h4">Sada&rsquo;s assistant, with limits</h3>
              <p>It reads only consultations and official updates published on Sada. Every finding links to its source.</p>
              <p>It explains and points. It doesn&rsquo;t speak for the government, predict decisions or write your response.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
