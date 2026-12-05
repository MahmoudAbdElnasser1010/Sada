"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CONSULTATIONS, DEPARTMENTS, ROLES, Role, TOPICS, daysLeft } from "@/lib/data";
import { ConsultationRow } from "./ConsultationRow";
import { PageHead } from "./PageHead";

type Sort = "closing" | "newest" | "responses";

export function BrowseAll() {
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const [dept, setDept] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [closingOnly, setClosingOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("closing");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setText(p.get("q") || "");
    setTopic(p.get("topic") || "");
    setDept(p.get("dept") || "");
    setClosingOnly(p.get("closing") === "1");
    const role = p.get("role") as Role | null;
    if (role && ROLES.some((r) => r.id === role)) setRoles([role]);
  }, []);

  // Searches from the header while this page is already open.
  useEffect(() => {
    const onFind = (e: Event) => setText((e as CustomEvent<string>).detail || "");
    window.addEventListener("sada:find", onFind);
    return () => window.removeEventListener("sada:find", onFind);
  }, []);

  const list = useMemo(() => {
    const t = text.trim().toLowerCase();
    return CONSULTATIONS.filter((c) => c.stage === 1)
      .filter((c) => !t || `${c.title} ${c.summary} ${c.id} ${c.department} ${c.topic}`.toLowerCase().includes(t))
      .filter((c) => !topic || c.topic === topic)
      .filter((c) => !dept || c.department === dept)
      .filter((c) => !roles.length || c.roles.some((r) => roles.includes(r)))
      .filter((c) => !closingOnly || daysLeft(c.closes) <= 7)
      .sort((a, b) =>
        sort === "closing"
          ? daysLeft(a.closes) - daysLeft(b.closes)
          : sort === "newest"
          ? b.opened.localeCompare(a.opened)
          : b.responses - a.responses
      );
  }, [text, topic, dept, roles, closingOnly, sort]);

  const total = CONSULTATIONS.filter((c) => c.stage === 1).length;
  const active: { label: string; clear: () => void }[] = [
    ...(text ? [{ label: `“${text}”`, clear: () => setText("") }] : []),
    ...(topic ? [{ label: topic, clear: () => setTopic("") }] : []),
    ...(dept ? [{ label: dept, clear: () => setDept("") }] : []),
    ...roles.map((r) => ({
      label: ROLES.find((x) => x.id === r)!.label,
      clear: () => setRoles((rs) => rs.filter((x) => x !== r)),
    })),
    ...(closingOnly ? [{ label: "Closing within 7 days", clear: () => setClosingOnly(false) }] : []),
  ];

  return (
    <>
      <PageHead
        crumbs={[{ label: "Consultations" }]}
        overline="Participate"
        title="Open consultations"
        lede={`${total} proposals are open for public feedback. Filter by topic, department or who they affect.`}
      >
        <form className="page-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="browse-q" className="sr-only">
            Search consultations
          </label>
          <input
            id="browse-q"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by keyword or reference, e.g. licence, bus, SC-2048"
          />
          <Link href="/#ask" className="page-search__ask">
            Or ask Sada in your own words
          </Link>
        </form>
      </PageHead>

      <div className="wrap page">
        <div className="browse">
          <aside className="browse__filters" aria-label="Filters">
            <h2 className="filters__title">Filter</h2>
            <label className="field">
              <span className="field__label">Topic</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">All topics</option>
                {TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Department</span>
              <select value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="">All departments</option>
                {DEPARTMENTS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <fieldset className="field">
              <legend className="field__label">Relevant to</legend>
              {ROLES.map((r) => (
                <label key={r.id} className="check">
                  <input
                    type="checkbox"
                    checked={roles.includes(r.id)}
                    onChange={() => setRoles((rs) => (rs.includes(r.id) ? rs.filter((x) => x !== r.id) : [...rs, r.id]))}
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>
            <fieldset className="field">
              <legend className="field__label">Closing date</legend>
              <label className="check">
                <input type="checkbox" checked={closingOnly} onChange={(e) => setClosingOnly(e.target.checked)} /> Closing within 7 days
              </label>
            </fieldset>
          </aside>

          <div>
            <div className="results-bar">
              <p className="result-count" aria-live="polite">
                <strong>{list.length}</strong> consultation{list.length === 1 ? "" : "s"}
              </p>
              <label className="sort">
                <span>Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="closing">Closing soonest</option>
                  <option value="newest">Newest</option>
                  <option value="responses">Most responses</option>
                </select>
              </label>
            </div>
            {active.length > 0 && (
              <div className="active-filters">
                {active.map((a) => (
                  <button key={a.label} className="chip chip--filter" onClick={a.clear} aria-label={`Remove filter ${a.label}`}>
                    {a.label} <span aria-hidden="true">✕</span>
                  </button>
                ))}
                <button
                  className="link-btn"
                  onClick={() => {
                    setText("");
                    setTopic("");
                    setDept("");
                    setRoles([]);
                    setClosingOnly(false);
                  }}
                >
                  Clear all
                </button>
              </div>
            )}
            <div className="c-grid c-grid--2">
              {list.map((c) => (
                <ConsultationRow key={c.id} c={c} />
              ))}
            </div>
            {list.length === 0 && (
              <div className="empty">
                <p>No open consultations match these filters.</p>
                <p className="small">
                  Try removing a filter, browse <Link href="/topics/">by topic</Link>, or <Link href="/#ask">ask Sada</Link> in
                  your own words.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
