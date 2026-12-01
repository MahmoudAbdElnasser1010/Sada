"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getConsultation, shortDate } from "@/lib/data";
import { SavedResponse, loadResponses } from "@/lib/store";
import { EchoTrail } from "./Echo";

export function MyResponses() {
  const [list, setList] = useState<SavedResponse[] | null>(null);
  useEffect(() => setList(loadResponses()), []);

  if (list === null) return <div className="wrap page" />;

  return (
    <div className="wrap page">
      <p className="notice notice--info">
        Prototype: responses are kept in this browser tab only. In the live service they would be linked to your National ID.
      </p>
      {list.length === 0 ? (
        <div className="empty empty--center">
          <h2 className="h3">You haven&rsquo;t responded to any consultations yet</h2>
          <p>When you respond, you&rsquo;ll be able to track each consultation here until the government publishes its decision.</p>
          <div className="empty__actions">
            <Link href="/consultations/" className="btn btn--primary">
              Browse open consultations
            </Link>
            <Link href="/#ask" className="btn btn--ghost">
              Ask Sada what affects you
            </Link>
          </div>
        </div>
      ) : (
        <ul className="resp-list">
          {list.map((r) => {
            const c = getConsultation(r.id)!;
            return (
              <li key={r.id} className="resp">
                <div className="resp__main">
                  <p className="resp__meta">
                    {c.department} · <span className="mono">{r.ref}</span>
                  </p>
                  <h2 className="resp__title">
                    <Link href={`/consultations/${c.id}/`}>{c.title}</Link>
                  </h2>
                  <p className="small muted">
                    Your view: <strong>{r.view}</strong> · You can change it until {shortDate(c.closes)} · Government response
                    expected {c.responseExpected}
                  </p>
                </div>
                <div className="resp__trail">
                  <EchoTrail current={c.stage} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
