"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CONSULTATIONS, DEPARTMENTS, ROLES, Role, TOPICS, daysLeft } from "@/lib/data";
import { ConsultationRow } from "./ConsultationRow";

type Sort = "closing" | "newest" | "responses";
const SORTS: { id: Sort; label: string }[] = [
  { id: "closing", label: "Closing soon" },
  { id: "newest", label: "Newest" },
  { id: "responses", label: "Most responses" },
];

export function OpenConsultations() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [sort, setSort] = useState<Sort>("closing");
  const [topic, setTopic] = useState("");
  const [dept, setDept] = useState("");

  const list = useMemo(() => {
    let l = CONSULTATIONS.filter((c) => c.stage === 1);
    if (roles.length) l = l.filter((c) => c.roles.some((r) => roles.includes(r)));
    if (topic) l = l.filter((c) => c.topic === topic);
    if (dept) l = l.filter((c) => c.department === dept);
    l = [...l].sort((a, b) =>
      sort === "closing"
        ? daysLeft(a.closes) - daysLeft(b.closes)
        : sort === "newest"
        ? b.opened.localeCompare(a.opened)
        : b.responses - a.responses
    );
    return l;
  }, [roles, sort, topic, dept]);

  const toggle = (r: Role) => setRoles((rs) => (rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]));
  const roleLabel = roles.map((r) => ROLES.find((x) => x.id === r)!.label.toLowerCase()).join(" or ");

  return (
    <>
      <section className="find-band" id="find" aria-labelledby="find-title">
        <div className="wrap find">
          <div>
            <h2 id="find-title" className="find__title">
              Find consultations that matter to you
            </h2>
            <p className="find__note">No typing, no AI, no account. Used only to filter this page. Not saved, not linked to you.</p>
          </div>
          <div className="find__chips" role="group" aria-label="I'm a…">
            <span className="find__lead">I&rsquo;m a…</span>
            {ROLES.map((r) => (
              <button
                key={r.id}
                className={`chip chip--role ${roles.includes(r.id) ? "is-on" : ""}`}
                aria-pressed={roles.includes(r.id)}
                onClick={() => toggle(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="open-title" id="open">
        <div className="wrap">
          <div className="section__head">
            <div>
              <p className="overline">Open now</p>
              <h2 id="open-title" className="h2">
                Open consultations
              </h2>
            </div>
            <Link href="/consultations/" className="link-strong">
              Browse all consultations →
            </Link>
          </div>

          <div className="toolbar">
            <div className="tabs" role="tablist" aria-label="Sort">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={sort === s.id}
                  className={`tab ${sort === s.id ? "is-on" : ""}`}
                  onClick={() => setSort(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="filters">
              <label>
                <span className="sr-only">Topic</span>
                <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="">All topics</option>
                  {TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">Department</span>
                <select value={dept} onChange={(e) => setDept(e.target.value)}>
                  <option value="">All departments</option>
                  {DEPARTMENTS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <p className="result-count" aria-live="polite">
            {roles.length ? (
              <>
                {list.length} consultation{list.length === 1 ? "" : "s"} for {roleLabel} ·{" "}
                <button className="link-btn" onClick={() => setRoles([])}>
                  Clear
                </button>
              </>
            ) : (
              <>{list.length} open consultations</>
            )}
          </p>

          <div className="c-grid">
            {list.slice(0, 6).map((c) => (
              <ConsultationRow key={c.id} c={c} />
            ))}
          </div>
          {list.length === 0 && (
            <p className="empty">No open consultations match these filters. Try removing one.</p>
          )}
          {list.length > 6 && (
            <p className="more">
              <Link href="/consultations/" className="btn btn--ghost">
                See all {list.length}
              </Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
