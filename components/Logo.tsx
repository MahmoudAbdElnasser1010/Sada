/**
 * Sada mark: an open ripple around a point. A voice, and its echo coming back.
 * The open side also reads as a soft "S".
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="logo-mark">
      <rect width="40" height="40" rx="20" fill="#EEF0FF" />
      <path
        d="M12 26.5c2.2 2 5 3 8 3 5.2 0 9.5-4.3 9.5-9.5S25.2 10.5 20 10.5c-3 0-5.8 1-8 3"
        fill="none"
        stroke="#3B35D6"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M15.4 23.4a6 6 0 1 0 0-6.8" fill="none" stroke="#3B35D6" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      <circle cx="20" cy="20" r="2.4" fill="#3B35D6" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`logo ${light ? "logo--light" : ""}`}>
      <LogoMark />
      <span className="logo__name">sada</span>
      <span className="logo__ar" lang="ar">
        صدى
      </span>
    </span>
  );
}
