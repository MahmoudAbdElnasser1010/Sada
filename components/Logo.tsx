/**
 * Sada emblem: an "S" monogram inside a seal ring of points (many voices, one record).
 * Deep national green, white monogram, gold ring.
 */
export function LogoMark({ size = 40, title }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className="logo-mark"
    >
      <rect width="48" height="48" rx="10" fill="#0E4A3A" />
      <circle cx="24" cy="24" r="18.2" fill="none" stroke="#C9A24F" strokeWidth="0.9" />
      <circle cx="24" cy="24" r="15.6" fill="none" stroke="#C9A24F" strokeWidth="1.5" strokeDasharray="1.6 2.48" strokeLinecap="round" />
      <path
        d="M29.6 17.8a5.9 5.9 0 1 0-5.6 6.2 5.9 5.9 0 1 1-5.6 6.2"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`logo ${dark ? "logo--dark" : ""}`}>
      <LogoMark size={42} />
      <span className="logo__text">
        <span className="logo__name">
          Sada <span className="logo__ar" lang="ar">صدى</span>
        </span>
        <span className="logo__tag">National Participation Platform</span>
      </span>
    </span>
  );
}
