"use client";

import { useState } from "react";
import { OUTCOMES, Outcome } from "@/lib/data";
import { OutcomeCard, OutcomeFeature } from "./Outcomes";

const FILTERS: ("All" | Outcome["verdict"])[] = ["All", "Changed", "Partly changed", "Not changed"];

export function OutcomesList() {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const list = OUTCOMES.filter((o) => f === "All" || o.verdict === f);
  const [first, ...rest] = list;
  return (
    <div className="wrap page">
      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter by result">
          {FILTERS.map((x) => (
            <button key={x} role="tab" aria-selected={f === x} className={`tab ${f === x ? "is-on" : ""}`} onClick={() => setF(x)}>
              {x} <span className="tab__n">{x === "All" ? OUTCOMES.length : OUTCOMES.filter((o) => o.verdict === x).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="stack">
        {first && first.themes ? <OutcomeFeature o={first} /> : null}
        <ul className="ledger">
          {(first && first.themes ? rest : list).map((o) => (
            <OutcomeCard key={o.id} o={o} />
          ))}
        </ul>
      </div>
    </div>
  );
}
