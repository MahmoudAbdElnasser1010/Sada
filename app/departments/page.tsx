import Link from "next/link";
import { ConsultationRow, initials } from "@/components/ConsultationRow";
import { PageHead } from "@/components/PageHead";
import { CONSULTATIONS, DEPARTMENTS, OUTCOMES, slugify } from "@/lib/data";

export const metadata = { title: "Departments · Sada" };

export default function DepartmentsPage() {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  return (
    <>
      <PageHead
        crumbs={[{ label: "Departments" }]}
        overline="Browse"
        title="Consultations by department"
        lede="Every government department that is consulting the public, with its open consultations and published decisions."
      />
      <div className="wrap page">
        <ul className="dept-index">
          {DEPARTMENTS.map((d) => {
            const n = open.filter((c) => c.department === d).length;
            const o = OUTCOMES.filter((x) => x.department === d).length;
            return (
              <li key={d}>
                <a href={`#${slugify(d)}`} className="dept-index__item">
                  <span className="dept__badge">{initials(d)}</span>
                  <span className="dept-index__name">{d}</span>
                  <span className="dept-index__meta">
                    {n} open{o ? ` · ${o} decision${o === 1 ? "" : "s"}` : ""}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        {DEPARTMENTS.map((d) => {
          const list = open.filter((c) => c.department === d);
          const outs = OUTCOMES.filter((x) => x.department === d);
          return (
            <section key={d} id={slugify(d)} className="group">
              <div className="group__head">
                <h2 className="h3">{d}</h2>
                <span className="muted small">
                  {list.length} open
                  {outs.length > 0 && (
                    <>
                      {" "}
                      · <Link href="/outcomes/">{outs.length} published decision{outs.length === 1 ? "" : "s"}</Link>
                    </>
                  )}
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
