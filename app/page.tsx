import Link from "next/link";
import { AskSada } from "@/components/AskSada";
import { EchoGlyph } from "@/components/Echo";
import { OpenConsultations } from "@/components/OpenConsultations";
import { Arrow, OutcomeCard, OutcomeFeature } from "@/components/Outcomes";
import { CONSULTATIONS, DEPARTMENTS, OUTCOMES, TOPICS, slugify as slug } from "@/lib/data";

const TASKS = [
  {
    href: "/#find",
    title: "Find what affects you",
    text: "Filter by your role, or ask Sada about your situation.",
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  },
  {
    href: "/consultations/",
    title: "Respond to a consultation",
    text: "Browse everything open for feedback, by closing date.",
    icon: "M4 5h16v11H8l-4 4zM8 9h8M8 12h5",
  },
  {
    href: "/outcomes/",
    title: "See what changed",
    text: "What was proposed, what people said and what was decided.",
    icon: "M4 19h16M7 16V9M12 16V5M17 16v-4",
  },
  {
    href: "/my-responses/",
    title: "Track your responses",
    text: "See what you've submitted and when decisions are due.",
    icon: "M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11",
  },
];

export default function Home() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const [featured, ...ledger] = OUTCOMES;

  return (
    <>
      <AskSada />

      {/* ---------- Quick tasks ---------- */}
      <section className="tasks" aria-labelledby="tasks-title">
        <div className="wrap">
          <h2 id="tasks-title" className="sr-only">
            What would you like to do?
          </h2>
          <ul className="tasks__grid">
            {TASKS.map((t) => (
              <li key={t.title}>
                <Link href={t.href} className="task">
                  <span className="task__icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={t.icon} />
                    </svg>
                  </span>
                  <span className="task__body">
                    <span className="task__title">{t.title}</span>
                    <span className="task__text">{t.text}</span>
                  </span>
                  <span className="task__arrow">
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <OpenConsultations />

      {/* ---------- Browse ---------- */}
      <section className="section section--white" id="browse" aria-labelledby="browse-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">Browse</p>
              <h2 id="browse-title" className="h2">
                Browse by topic
              </h2>
            </div>
            <Link href="/topics/" className="link-strong">
              All topics <Arrow size={14} />
            </Link>
          </div>
          <div className="topic-grid">
            {TOPICS.map((t) => {
              const n = open.filter((c) => c.topic === t).length;
              return (
                <Link key={t} href={`/topics/#${slug(t)}`} className="topic-tile">
                  <span className="topic-tile__name">{t}</span>
                  <span className="topic-tile__count">
                    {n} open consultation{n === 1 ? "" : "s"} <Arrow size={14} />
                  </span>
                </Link>
              );
            })}
            <Link href="/departments/" className="topic-tile topic-tile--alt">
              <span className="topic-tile__name">Browse by department</span>
              <span className="topic-tile__count">
                {DEPARTMENTS.length} departments <Arrow size={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Outcomes ---------- */}
      <section className="section" id="outcomes" aria-labelledby="out-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">What changed</p>
              <h2 id="out-title" className="h2">
                Your input, on the record
              </h2>
              <p className="lede">
                What the government proposed, what people said, and what was decided, including when proposals
                didn&rsquo;t change.
              </p>
            </div>
            <Link href="/outcomes/" className="link-strong">
              All outcomes <Arrow size={14} />
            </Link>
          </div>
          <OutcomeFeature o={featured} />
          <ul className="ledger">
            {ledger.map((o) => (
              <OutcomeCard key={o.id} o={o} />
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section section--white" aria-labelledby="how-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">How Sada works</p>
              <h2 id="how-title" className="h2">
                Clear rules for every consultation
              </h2>
            </div>
            <Link href="/how-it-works/" className="link-strong">
              How it works <Arrow size={14} />
            </Link>
          </div>
          <div className="how">
            <Link href="/how-it-works/#process" className="how__card">
              <span className="how__no">01</span>
              <h3 className="h4">Every consultation closes the loop</h3>
              <p>Proposals move from open, to reviewing, to a published government response. You can follow each step.</p>
            </Link>
            <Link href="/how-it-works/#data" className="how__card">
              <span className="how__no">02</span>
              <h3 className="h4">Your data stays yours</h3>
              <p>Browse and ask without an account. Sign in with National ID only to submit. Responses are anonymous by default.</p>
            </Link>
            <Link href="/how-it-works/#assistant" className="how__card">
              <span className="how__no">
                <EchoGlyph size={16} />
              </span>
              <h3 className="h4">An assistant with limits</h3>
              <p>Sada&rsquo;s assistant explains and points to sources. It never speaks for the government or writes your response.</p>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
