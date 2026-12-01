"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CONSULTATIONS, DEPARTMENTS, ROLES, Role, TOPICS, daysLeft } from "@/lib/data";
import { ConsultationRow } from "./ConsultationRow";

export function BrowseAll() {
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const [dept, setDept] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [closingOnly, setClosingOnly] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setTopic(p.get("topic") || "");
    setDept(p.get("dept") || "");
  }, []);

  const list = useMemo(() => {
    const t = text.trim().toLowerCase();
    return CONSULTATIONS.filter((c) => c.stage === 1)
      .filter((c) => !t || `${c.title} ${c.summary} ${c.id} ${c.department}`.toLowerCase().includes(t))
      .filter((c) => !topic || c.topic === topic)
      .filter((c) => !dept || c.department === dept)
      .filter((c) => !roles.length || c.roles.some((r) => roles.includes(r)))
      .filter((c) => !closingOnly || daysLeft(c.closes) <= 7)
      .sort((a, b) => daysLeft(a.closes) - daysLeft(b.closes));
  }, [text, topic, dept, roles, closingOnly]);

  const anyFilter = text || topic || dept || roles.length || closingOnly;

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span>/</span> <span>Consultations</span>
      </nav>
      <div className="section__head">
        <div>
          <p className="overline">Browse</p>
          <h1 className="h1">All open consultations</h1>
          <p className="lede">Every consultation the government has open for public input, sorted by closing date.</p>
        </div>
        <Link href="/" className="link-strong">
          Or ask Sada what affects you →
        </Link>
      </div>

      <div className="browse">
        <aside className="browse__filters" aria-label="Filters">
          <label className="field">
            <span className="field__label">Search by keyword</span>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. licence, bus, rent" />
          </label>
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
                  onChange={() =>
                    setRoles((rs) => (rs.includes(r.id) ? rs.filter((x) => x !== r.id) : [...rs, r.id]))
                  }
                />
                {r.label}
              </label>
            ))}
          </fieldset>
          <label className="check">
            <input type="checkbox" checked={closingOnly} onChange={(e) => setClosingOnly(e.target.checked)} /> Closing
            within 7 days
          </label>
          {anyFilter ? (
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
              Clear all filters
            </button>
          ) : null}
        </aside>
        <div>
          <p className="result-count" aria-live="polite">
            {list.length} consultation{list.length === 1 ? "" : "s"}
          </p>
          <div className="c-grid c-grid--2">
            {list.map((c) => (
              <ConsultationRow key={c.id} c={c} />
            ))}
          </div>
          {list.length === 0 && <p className="empty">No open consultations match. Try removing a filter.</p>}
        </div>
      </div>
    </div>
  );
}
