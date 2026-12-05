"use client";

import Link from "next/link";
import { KeyboardEvent, useRef, useState } from "react";
import { CONSULTATIONS, Consultation, daysLeft, fmt, shortDate } from "@/lib/data";
import { Icon } from "./Icons";

type TabId = "closing" | "new" | "popular";

const TABS: { id: TabId; label: string; note: string; href: string }[] = [
  { id: "closing", label: "Closing soon", note: "Respond before the deadline to be counted.", href: "/consultations/?closing=1" },
  { id: "new", label: "Newly opened", note: "The latest proposals open for public feedback.", href: "/consultations/" },
  { id: "popular", label: "Most responses", note: "Where the most people have already had their say.", href: "/consultations/" },
];

function pick(id: TabId): Consultation[] {
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const sorted =
    id === "closing"
      ? [...open].sort((a, b) => daysLeft(a.closes) - daysLeft(b.closes))
      : id === "new"
        ? [...open].sort((a, b) => b.opened.localeCompare(a.opened))
        : [...open].sort((a, b) => b.responses - a.responses);
  return sorted.slice(0, 4);
}

export function OpenNow() {
  const [tab, setTab] = useState<TabId>("closing");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const total = CONSULTATIONS.filter((c) => c.stage === 1).length;
  const current = TABS.find((t) => t.id === tab)!;
  const list = pick(tab);

  function onKey(e: KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div className="open-now">
      <div className="open-now__bar">
        <div className="open-tabs" role="tablist" aria-label="Show consultations">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="open-panel"
              tabIndex={tab === t.id ? 0 : -1}
              className={`open-tab ${tab === t.id ? "is-on" : ""}`}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="open-now__note">{current.note}</p>
      </div>

      <ul className="open-list" id="open-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {list.map((c) => {
          const left = daysLeft(c.closes);
          const soon = left <= 7;
          return (
            <li key={c.id}>
              <Link href={`/consultations/${c.id}/`} className="shaping__item">
                <span className="shaping__meta">
                  <span className="shaping__topic">
                    <Icon name={c.topic} size={14} /> {c.topic}
                  </span>
                  <span className="shaping__dept">{c.department}</span>
                </span>
                <span className="shaping__name">{c.title}</span>
                <span className="shaping__summary">{c.summary}</span>
                <span className="shaping__foot">
                  <span className={`shaping__status ${soon ? "is-soon" : ""}`}>
                    <span className="shaping__dot" aria-hidden="true" />
                    {soon ? `Closes in ${left} ${left === 1 ? "day" : "days"}` : `Open for input, closes ${shortDate(c.closes)}`}
                  </span>
                  <span className="shaping__count">
                    {tab === "new" ? `Opened ${shortDate(c.opened)}` : `${fmt(c.responses)} responses`}
                  </span>
                </span>
                <span className="shaping__go" aria-hidden="true">
                  <Icon name="arrow" size={18} stroke={2} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <Link href={current.href} className="shaping__all">
        {tab === "closing" ? "See everything closing soon" : `See all ${total} open consultations`}
      </Link>
    </div>
  );
}
