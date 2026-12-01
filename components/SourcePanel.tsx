"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Consultation, STAGES, longDate } from "@/lib/data";

export function SourcePanel({
  c,
  highlight,
  onClose,
}: {
  c: Consultation;
  highlight: string[];
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="panel-layer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="panel" role="dialog" aria-modal="true" aria-labelledby="src-title">
        <div className="panel__head">
          <span className="eyebrow">Official source</span>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close source">
            ✕
          </button>
        </div>
        <h2 id="src-title" className="panel__title">
          {c.title}
        </h2>
        <dl className="meta-table">
          <dt>Department</dt>
          <dd>{c.department}</dd>
          <dt>Consultation</dt>
          <dd className="mono">{c.id}</dd>
          <dt>Published</dt>
          <dd>{longDate(c.opened)}</dd>
          <dt>Closes</dt>
          <dd>{longDate(c.closes)}</dd>
          <dt>Status</dt>
          <dd>{STAGES[c.stage]}</dd>
        </dl>
        <p className="small muted">The lines Sada quoted are highlighted.</p>
        <div className="panel__doc">
          {c.sections.slice(0, 3).map((s) => (
            <section key={s.no}>
              <h3>
                {s.no}. {s.title}
              </h3>
              {s.paras.map((t, i) => {
                const ref = `${s.no}.${i + 1}`;
                return (
                  <p key={ref} className={highlight.includes(ref) ? "hl" : undefined}>
                    <span className="para-ref">§{ref}</span> {t}
                  </p>
                );
              })}
            </section>
          ))}
        </div>
        <div className="panel__foot">
          <Link href={`/consultations/${c.id}/`} className="btn btn--primary">
            Open the full consultation
          </Link>
          <span className="small muted">{c.documents[0].meta}</span>
        </div>
      </aside>
    </div>
  );
}
