import { STAGES } from "@/lib/data";

/** The Sada mark: a point and three arcs. Stroke is in screen pixels (1.5px by default) at any size. */
export function EchoGlyph({ size = 18, className = "", stroke = 1.5 }: { size?: number; className?: string; stroke?: number }) {
  return (
    <svg
      className={`echo-glyph ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
    >
      <circle cx="5" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path d="M10 7.5a6.5 6.5 0 0 1 0 9" vectorEffect="non-scaling-stroke" />
      <path d="M14 4.5a10.5 10.5 0 0 1 0 15" vectorEffect="non-scaling-stroke" />
      <path d="M18 2a14 14 0 0 1 0 20" opacity=".5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Decorative concentric "echo" rings for the hero background. */
export function EchoRings() {
  const rings = [90, 170, 250, 330, 410, 490, 570];
  return (
    <div className="rings" aria-hidden="true">
      <svg viewBox="-600 -600 1200 1200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="ring-fade" cx="0" cy="0" r="600" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity=".22" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {rings.map((r) => (
          <circle key={r} r={r} fill="none" stroke="url(#ring-fade)" strokeWidth="1" />
        ))}
        <circle r="6" style={{ fill: "var(--signal)" }} />
        <circle className="rings__pulse" r="90" fill="none" style={{ stroke: "var(--signal)" }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <circle className="rings__pulse rings__pulse--2" r="90" fill="none" style={{ stroke: "var(--mint)" }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Lifecycle rail used everywhere: cards, policy page, receipt, outcomes. */
export function EchoTrail({
  current,
  dates,
  mini = false,
  label,
}: {
  current: number;
  dates?: (string | undefined)[];
  mini?: boolean;
  label?: string;
}) {
  return (
    <div className={mini ? "trail trail--mini" : "trail"}>
      <ol aria-label={label || `Stage: ${STAGES[current]}`}>
        {STAGES.map((s, i) => {
          const state = i < current ? "past" : i === current ? "now" : "next";
          return (
            <li key={s} className={`trail__step trail__step--${state}`} aria-current={i === current ? "step" : undefined}>
              <span className="trail__bar" />
              {!mini && (
                <span className="trail__text">
                  <span className="trail__name">{s}</span>
                  {dates?.[i] && <span className="trail__date">{dates[i]}</span>}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {mini && <span className="trail__mini-label">{STAGES[current]}</span>}
    </div>
  );
}
