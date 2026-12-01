"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CONSULTATIONS, daysLeft } from "@/lib/data";
import { ConsultationRow } from "./ConsultationRow";

type Sort = "closing" | "newest" | "responses";
const SORTS: { id: Sort; label: string }[] = [
  { id: "closing", label: "Closing soon" },
  { id: "newest", label: "Newest" },
  { id: "responses", label: "Most responses" },
];

export function OpenConsultations() {
  const [sort, setSort] = useState<Sort>("closing");
  const list = useMemo(
    () =>
      CONSULTATIONS.filter((c) => c.stage === 1).sort((a, b) =>
        sort === "closing"
          ? daysLeft(a.closes) - daysLeft(b.closes)
          : sort === "newest"
          ? b.opened.localeCompare(a.opened)
          : b.responses - a.responses
      ),
    [sort]
  );

  return (
    <section className="section" aria-labelledby="open-title" id="open">
      <div className="wrap">
        <div className="section__head">
          <div>
            <h2 id="open-title" className="h2">
              Open for your feedback
            </h2>
            <p className="lede">{list.length} proposals are waiting for public input right now.</p>
          </div>
          <div className="tabs" role="tablist" aria-label="Sort consultations">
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
        </div>
        <div className="c-grid">
          {list.slice(0, 6).map((c) => (
            <ConsultationRow key={c.id} c={c} />
          ))}
        </div>
        <p className="more">
          <Link href="/consultations/" className="btn btn--ghost">
            See all {list.length} consultations
          </Link>
        </p>
      </div>
    </section>
  );
}
