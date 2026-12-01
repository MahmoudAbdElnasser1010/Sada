import Link from "next/link";
import { AskSada } from "@/components/AskSada";
import { Icon } from "@/components/Icons";
import { OpenConsultations } from "@/components/OpenConsultations";
import { OutcomeFeature } from "@/components/Outcomes";
import { CONSULTATIONS, DEPARTMENTS, OUTCOMES, TOPICS, slugify } from "@/lib/data";

export default function Home() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);

  return (
    <>
      <AskSada />

      <OpenConsultations />

      <section className="section section--mist" aria-labelledby="topics-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <h2 id="topics-title" className="h2">
                Browse by topic
              </h2>
              <p className="lede">Or see every consultation grouped by the department running it.</p>
            </div>
            <Link href="/departments/" className="btn btn--ghost">
              Browse {DEPARTMENTS.length} departments
            </Link>
          </div>
          <div className="topic-grid">
            {TOPICS.map((t) => {
              const n = open.filter((c) => c.topic === t).length;
              return (
                <Link key={t} href={`/topics/#${slugify(t)}`} className="topic-tile">
                  <span className="topic-tile__icon">
                    <Icon name={t} size={22} />
                  </span>
                  <span className="topic-tile__name">{t}</span>
                  <span className="topic-tile__count">{n} open</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="out-title">
        <div className="wrap">
          <div className="section__head">
            <div>
              <h2 id="out-title" className="h2">
                What changed because people spoke up
              </h2>
              <p className="lede">
                Every consultation ends with a published decision, including when the government didn&rsquo;t follow public
                input and why.
              </p>
            </div>
            <Link href="/outcomes/" className="btn btn--ghost">
              See all outcomes
            </Link>
          </div>
          <OutcomeFeature o={OUTCOMES[0]} />
        </div>
      </section>
    </>
  );
}
