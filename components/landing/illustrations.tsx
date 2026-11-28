/** Flat, Khan-style illustrations drawn with Bridge EDU's palette. */

export function LearningIllustration() {
  return (
    <svg
      viewBox="0 0 480 340"
      className="w-full"
      role="img"
      aria-label="Illustration of a laptop, pencil and study tools"
    >
      {/* window */}
      <rect x="150" y="60" width="270" height="200" rx="12" fill="#F3F0E8" />
      <rect x="150" y="60" width="270" height="34" rx="12" fill="#E4E0D4" />
      <circle cx="172" cy="77" r="6" fill="#E88B39" />
      <circle cx="192" cy="77" r="6" fill="#F7C04A" />
      <circle cx="212" cy="77" r="6" fill="#3FBF95" />
      {/* text lines */}
      <rect x="172" y="112" width="150" height="10" rx="5" fill="#C9CDBF" />
      <rect x="172" y="134" width="200" height="10" rx="5" fill="#DDDBCF" />
      <rect x="172" y="156" width="120" height="10" rx="5" fill="#DDDBCF" />
      {/* pencil */}
      <g transform="rotate(-32 210 190)">
        <rect x="150" y="182" width="150" height="22" rx="4" fill="#F2B53C" />
        <rect x="296" y="182" width="18" height="22" rx="4" fill="#E88B39" />
        <polygon points="150,182 124,193 150,204" fill="#EAD9BC" />
        <polygon points="132,188 124,193 132,198" fill="#0B1C46" />
      </g>
      {/* set square */}
      <polygon points="70,290 190,290 70,170" fill="#8FA9DA" />
      <polygon points="100,262 138,262 100,224" fill="#F7F2E7" />
      {/* star */}
      <path
        d="M62 84 l10 24 24 10 -24 10 -10 24 -10 -24 -24 -10 24 -10 z"
        fill="#F7C04A"
      />
      {/* apple */}
      <circle cx="352" cy="296" r="26" fill="#E14B68" />
      <rect x="348" y="264" width="5" height="14" rx="2.5" fill="#17503D" />
      <ellipse cx="362" cy="266" rx="10" ry="5" fill="#3FBF95" transform="rotate(-20 362 266)" />
    </svg>
  );
}

export function ResultsIllustration() {
  return (
    <svg
      viewBox="0 0 480 340"
      className="w-full"
      role="img"
      aria-label="Illustration of rising progress bars"
    >
      {/* dashed arc */}
      <path
        d="M96 236 C 140 130, 210 110, 268 150"
        fill="none"
        stroke="#0B1C46"
        strokeWidth="3"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      {/* bars */}
      <rect x="70" y="230" width="90" height="110" rx="10" fill="#E88B39" />
      <rect x="180" y="180" width="90" height="160" rx="10" fill="#F2B53C" />
      <rect x="290" y="120" width="90" height="220" rx="10" fill="#56A8DC" />
      <rect x="400" y="70" width="90" height="270" rx="10" fill="#F2A5C4" />
      {/* flag on tallest bar */}
      <rect x="442" y="18" width="4" height="56" fill="#0B1C46" />
      <path d="M446 20 l52 14 -52 14 z" fill="#0B1C46" />
      {/* avatar dot */}
      <circle cx="120" cy="106" r="26" fill="#F6C190" />
      <circle cx="112" cy="100" r="4" fill="#0B1C46" />
      <circle cx="128" cy="100" r="4" fill="#0B1C46" />
      <path
        d="M108 114 q12 10 24 0"
        fill="none"
        stroke="#0B1C46"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
