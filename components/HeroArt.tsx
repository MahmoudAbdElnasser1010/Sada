/**
 * Hero illustration: people speaking up, their words travelling as echoes
 * (Sada's ripple) toward a public institution. Original artwork, brand blues only.
 */
export function HeroArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 80 560 440"
      role="img"
      aria-label="Illustration: residents speaking, with their voices travelling towards a government building"
    >
      <defs>
        <clipPath id="ha-clip">
          <rect y="80" width="560" height="440" rx="28" />
        </clipPath>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3F7FF" />
          <stop offset="1" stopColor="#E3ECFD" />
        </linearGradient>
      </defs>

      <g clipPath="url(#ha-clip)">
        <rect y="80" width="560" height="440" fill="url(#ha-sky)" />

        {/* Echo ripples from the speakers */}
        {[70, 135, 200, 265, 330, 395].map((r, i) => (
          <circle key={r} cx="150" cy="430" r={r} fill="none" stroke="#1D5BD8" strokeOpacity={0.2 - i * 0.03} strokeWidth="1.5" />
        ))}

        {/* Sun disc */}
        <circle cx="456" cy="146" r="40" fill="#FFFFFF" fillOpacity="0.9" />

        {/* Ground */}
        <rect x="0" y="434" width="560" height="86" fill="#D5E2FC" />
        <rect x="0" y="434" width="560" height="3" fill="#C2D5FA" />

        {/* Building */}
        <g>
          <rect x="246" y="420" width="268" height="14" rx="2" fill="#BFD2F9" />
          <rect x="258" y="406" width="244" height="14" rx="2" fill="#CFDDFB" />
          <rect x="268" y="394" width="224" height="12" rx="2" fill="#FFFFFF" />
          <rect x="274" y="246" width="212" height="148" fill="#C9D9FA" />
          {[282, 323, 364, 405, 446].map((x) => (
            <g key={x}>
              <rect x={x} y="246" width="24" height="148" fill="#FFFFFF" />
              <rect x={x + 18} y="246" width="6" height="148" fill="#DCE7FD" />
            </g>
          ))}
          <rect x="262" y="228" width="236" height="18" rx="2" fill="#FFFFFF" />
          <rect x="262" y="242" width="236" height="4" fill="#DCE7FD" />
          <path d="M254 228 L380 168 L506 228 Z" fill="#1D5BD8" />
          <path d="M290 221 L380 179 L470 221 Z" fill="#3B74E4" />
          <circle cx="380" cy="206" r="9" fill="#FFFFFF" />
          <circle cx="380" cy="206" r="3.5" fill="#1D5BD8" />
        </g>

        {/* Speech bubble, large */}
        <g>
          <path
            d="M162 246 h96 a14 14 0 0 1 14 14 v32 a14 14 0 0 1 -14 14 h-62 l-16 14 v-14 h-18 a14 14 0 0 1 -14 -14 v-32 a14 14 0 0 1 14 -14 z"
            fill="#FFFFFF"
          />
          <rect x="164" y="262" width="76" height="7" rx="3.5" fill="#1D5BD8" />
          <rect x="164" y="278" width="92" height="7" rx="3.5" fill="#C9D9FA" />
          <rect x="164" y="292" width="58" height="7" rx="3.5" fill="#C9D9FA" />
        </g>

        {/* Echo arcs travelling to the building */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${284 + i * 12} ${262 - i * 6} a ${20 + i * 6} ${20 + i * 6} 0 0 1 0 ${30 + i * 12}`}
            fill="none"
            stroke="#1D5BD8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity={0.75 - i * 0.22}
          />
        ))}

        {/* Small bubble with a tick */}
        <g>
          <path d="M60 298 h52 a12 12 0 0 1 12 12 v18 a12 12 0 0 1 -12 12 h-30 l-10 10 v-10 h-12 a12 12 0 0 1 -12 -12 v-18 a12 12 0 0 1 12 -12 z" fill="#FFFFFF" />
          <path d="M74 319 l7 7 l14 -14" fill="none" stroke="#1D5BD8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* People */}
        <g>
          {/* child */}
          <path d="M40 434 v-30 a17 17 0 0 1 34 0 v30 z" fill="#8DB0F5" />
          <circle cx="57" cy="382" r="11" fill="#E9B894" />
          {/* adult left */}
          <path d="M86 434 v-46 a22 22 0 0 1 44 0 v46 z" fill="#12306E" />
          <circle cx="108" cy="350" r="15" fill="#B57B57" />
          {/* adult right, speaking */}
          <path d="M146 434 v-56 a24 24 0 0 1 48 0 v56 z" fill="#1D5BD8" />
          <circle cx="170" cy="334" r="16" fill="#F2CDAF" />
          <path d="M154 330 a16 16 0 0 1 32 -4 c-8 -2 -18 -1 -32 4 z" fill="#12306E" />
        </g>
      </g>
    </svg>
  );
}
