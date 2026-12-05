import Link from "next/link";
import { AskSada } from "@/components/AskSada";
import { ConsultationRow } from "@/components/ConsultationRow";
import { EchoGlyph } from "@/components/Echo";
import { Icon } from "@/components/Icons";
import { OutcomeFeature } from "@/components/Outcomes";
import { CONSULTATIONS, DEPARTMENTS, OUTCOMES, ROLES, TOPICS, daysLeft, fmt, slugify } from "@/lib/data";

const FEATURES = [
  {
    icon: "ai",
    title: "Ask in your own words",
    text: "Describe your situation and Sada's assistant finds the consultations that may affect you, and explains why.",
    link: { href: "/#ask", label: "Ask Sada" },
  },
  {
    icon: "doc",
    title: "Proposals in plain language",
    text: "Every consultation has a short official summary, who's affected, key points and the full documents.",
    link: { href: "/consultations/SC-2048/", label: "See an example" },
  },
  {
    icon: "pen",
    title: "Respond in five minutes",
    text: "Give your view and your reasons in a short form. Your response is anonymous unless you choose otherwise.",
    link: { href: "/consultations/", label: "Find a consultation" },
  },
  {
    icon: "check",
    title: "See what changed",
    text: "Every consultation ends with a published decision, including where the government didn't follow public input.",
    link: { href: "/outcomes/", label: "View outcomes" },
  },
];

const STEPS = [
  { title: "Find what affects you", text: "Ask Sada, search by keyword, or browse by topic, department or who you are." },
  { title: "Understand the proposal", text: "Read the summary, check who's affected, and ask questions about the official text." },
  { title: "Have your say", text: "Submit your view before the closing date and follow the consultation until a decision is published." },
];

const FAQ = [
  {
    q: "Do I need an account to use Sada?",
    a: "No. You can browse, search and ask Sada's assistant without signing in. You only sign in with National ID when you submit a response, so each person responds once.",
  },
  {
    q: "Is Sada's assistant giving official advice?",
    a: "No. The assistant only reads consultations published on Sada. It quotes the official text, labels its own interpretation clearly, and links every answer to the source. When it can't answer, it says so.",
  },
  {
    q: "Will my response change the decision?",
    a: "Every response is read and analysed with all the others. The department publishes what it heard and what it decided, including where it did not follow public input and why.",
  },
  {
    q: "Is my response public?",
    a: "By default your words are published without your name. You can choose to include your name, or ask for your response to be used only for analysis.",
  },
  {
    q: "Can I change my response?",
    a: "Yes, until the consultation closes. You can see everything you've submitted in My responses.",
  },
];

export default function Home() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const closing = open.filter((c) => daysLeft(c.closes) <= 7).sort((a, b) => daysLeft(a.closes) - daysLeft(b.closes));
  const responses = open.reduce((s, c) => s + c.responses, 0);

  return (
    <>
      <AskSada />

      {/* Closing this week */}
      <section className="section section--tight" aria-labelledby="open-title" id="open">
        <div className="wrap">
          <div className="section__head">
            <div>
              <h2 id="open-title" className="h2">
                Closing this week
              </h2>
              <p className="lede">
                {closing.length} consultation{closing.length === 1 ? " closes" : "s close"} in the next 7 days. Respond
                before the deadline to be counted.
              </p>
            </div>
            <Link href="/consultations/?closing=1" className="btn btn--ghost">
              See everything closing soon
            </Link>
          </div>
          <div className="c-grid">
            {closing.map((c) => (
              <ConsultationRow key={c.id} c={c} />
            ))}
          </div>
          <div className="topic-row">
            <span className="topic-row__lead">Browse by topic</span>
            {TOPICS.map((t) => (
              <Link key={t} href={`/topics/#${slugify(t)}`} className="topic-chip">
                <Icon name={t} size={16} /> {t}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Start with who you are */}
      <section className="roles-band" aria-labelledby="roles-title">
        <div className="wrap roles-band__inner">
          <h2 id="roles-title" className="roles-band__title">
            Start with who you are
          </h2>
          <div className="roles-band__links">
            {ROLES.map((r) => (
              <Link key={r.id} href={`/consultations/?role=${r.id}`} className="role-pill">
                {r.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" aria-labelledby="features-title">
        <div className="wrap">
          <div className="section__intro">
            <h2 id="features-title" className="h2">
              Everything you need to take part
            </h2>
            <p className="lede">From the first question to the final decision, in one place.</p>
          </div>
          <div className="features">
            {FEATURES.map((f) => (
              <article key={f.title} className="feature">
                <span className={`feature__icon ${f.icon === "ai" ? "feature__icon--ai" : ""}`}>
                  {f.icon === "ai" ? <EchoGlyph size={22} /> : <Icon name={f.icon} size={22} />}
                </span>
                <h3 className="feature__title">{f.title}</h3>
                <p className="feature__text">{f.text}</p>
                <Link href={f.link.href} className="link-strong">
                  {f.link.label}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section--mist" aria-labelledby="how-title">
        <div className="wrap">
          <div className="section__intro">
            <h2 id="how-title" className="h2">
              How it works
            </h2>
            <p className="lede">Three steps, usually under ten minutes.</p>
          </div>
          <ol className="steps3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step3">
                <span className="step3__n">{i + 1}</span>
                <h3 className="step3__title">{s.title}</h3>
                <p className="step3__text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Stats band */}
      <section className="stats-band" aria-label="Sada in numbers">
        <div className="wrap">
          <dl className="stats-band__grid">
            <div>
              <dt>Open consultations</dt>
              <dd>{open.length}</dd>
            </div>
            <div>
              <dt>Responses so far</dt>
              <dd>{fmt(responses)}</dd>
            </div>
            <div>
              <dt>Government departments</dt>
              <dd>{DEPARTMENTS.length}</dd>
            </div>
            <div>
              <dt>Decisions published this year</dt>
              <dd>{OUTCOMES.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Outcome */}
      <section className="section section--mist" aria-labelledby="out-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <h2 id="out-title" className="h2">
                What changed because people spoke up
              </h2>
              <p className="lede">The latest published decision, and how public input shaped it.</p>
            </div>
            <Link href="/outcomes/" className="btn btn--ghost">
              See all outcomes
            </Link>
          </div>
          <OutcomeFeature o={OUTCOMES[0]} />
        </div>
      </section>

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <div>
            <h2 id="faq-title" className="h2">
              Questions people ask
            </h2>
            <p className="lede">
              Something else? Read <Link href="/how-it-works/">how Sada works</Link>.
            </p>
          </div>
          <div className="faq">
            {FAQ.map((f, i) => (
              <details key={f.q} className="faq__item" open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="cta-band" aria-labelledby="cta-title">
        <div className="wrap cta-band__inner">
          <div>
            <h2 id="cta-title" className="cta-band__title">
              Your voice belongs in the decision.
            </h2>
            <p className="cta-band__text">{open.length} consultations are open right now. It takes about five minutes to respond.</p>
          </div>
          <div className="cta-band__actions">
            <Link href="/#ask" className="btn btn--white btn--lg">
              Ask Sada what affects you
            </Link>
            <Link href="/consultations/" className="btn btn--outline-white btn--lg">
              Browse consultations
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
