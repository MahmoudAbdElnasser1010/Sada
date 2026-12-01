import Link from "next/link";
import { ConsultationRow } from "@/components/ConsultationRow";
import { PageHead } from "@/components/PageHead";
import { CONSULTATIONS, TOPICS, slugify } from "@/lib/data";

export const metadata = { title: "Topics · Sada" };

export default function TopicsPage() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  return (
    <>
      <PageHead
        crumbs={[{ label: "Topics" }]}
        overline="Browse"
        title="Consultations by topic"
        lede={`${open.length} open consultations across ${TOPICS.length} topics. Choose a topic to jump to it.`}
      >
        <nav className="jump" aria-label="Topics on this page">
          {TOPICS.map((t) => (
            <a key={t} href={`#${slugify(t)}`} className="jump__link">
              {t} <span className="jump__n">{open.filter((c) => c.topic === t).length}</span>
            </a>
          ))}
        </nav>
      </PageHead>
      <div className="wrap page">
        {TOPICS.map((t) => {
          const list = open.filter((c) => c.topic === t);
          return (
            <section key={t} id={slugify(t)} className="group">
              <div className="group__head">
                <h2 className="h3">{t}</h2>
                <span className="muted small">
                  {list.length} open · <Link href={`/consultations/?topic=${encodeURIComponent(t)}`}>Filter in all consultations</Link>
                </span>
              </div>
              <div className="c-grid">
                {list.map((c) => (
                  <ConsultationRow key={c.id} c={c} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
