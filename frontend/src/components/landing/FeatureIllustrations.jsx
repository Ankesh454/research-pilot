/**
 * Custom lightweight SVG line illustrations for the three Research Pilot feature cards.
 * Styled to match the editorial monochrome line-art aesthetic of Reference 3.
 */

export function RetrievalIllustration({ className = "h-44 w-full" }) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Stacked document sheets */}
      <path d="M56 54 L148 36 L192 94 L100 112 Z" fill="rgba(255,255,255,0.28)" />
      <path d="M74 70 L166 52 L210 110 L118 128 Z" fill="rgba(255,255,255,0.42)" />
      <path d="M90 88 L182 70 L226 128 L134 146 Z" fill="rgba(255,255,255,0.6)" />
      {/* Text lines on front sheet */}
      <path d="M114 98 L166 88" opacity="0.65" />
      <path d="M122 109 L174 99" opacity="0.5" />
      <path d="M130 120 L162 114" opacity="0.45" />
      {/* Magnifying lens hovering over matched passage */}
      <circle cx="176" cy="94" r="24" fill="rgba(250,228,215,0.55)" />
      <circle cx="176" cy="94" r="17" opacity="0.35" />
      <path d="M194 111 L214 131" strokeWidth="2.2" />
      {/* Subtle sparkle ticks */}
      <path d="M62 126 V134 M58 130 H66" opacity="0.55" />
      <path d="M222 52 V58 M219 55 H225" opacity="0.5" />
    </svg>
  );
}

export function ConversationIllustration({ className = "h-44 w-full" }) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Question bubble */}
      <rect x="44" y="34" width="128" height="46" rx="14" fill="rgba(255,255,255,0.65)" />
      <path d="M64 53 H142" opacity="0.6" />
      <path d="M64 65 H114" opacity="0.45" />
      <path d="M62 80 L58 92 L74 80" fill="rgba(255,255,255,0.65)" />

      {/* Grounded answer bubble */}
      <rect x="98" y="92" width="142" height="58" rx="14" fill="rgba(255,255,255,0.8)" />
      <path d="M118 112 H214" opacity="0.7" />
      <path d="M118 124 H198" opacity="0.55" />
      <path d="M118 136 H162" opacity="0.45" />
      {/* Citation pills inside answer */}
      <rect x="172" y="131" width="22" height="11" rx="4" opacity="0.75" />
      <rect x="198" y="131" width="22" height="11" rx="4" opacity="0.55" />

      {/* Connecting thread */}
      <path d="M178 60 C198 60, 206 74, 204 88" strokeDasharray="3 4" opacity="0.55" />
      <circle cx="204" cy="88" r="2.5" fill="currentColor" />
      {/* Spark ticks */}
      <path d="M56 122 V130 M52 126 H60" opacity="0.45" />
      <path d="M214 48 V54 M211 51 H217" opacity="0.5" />
    </svg>
  );
}

export function ManagementIllustration({ className = "h-44 w-full" }) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Clean isometric folder base */}
      <path
        d="M66 64 H122 L134 78 H214 V142 Q214 148 208 148 H72 Q66 148 66 142 Z"
        fill="rgba(255,255,255,0.62)"
      />
      {/* Tucked PDF cards */}
      <rect x="86" y="42" width="66" height="44" rx="6" fill="rgba(255,255,255,0.9)" />
      <path d="M98 56 H134" opacity="0.55" />
      <path d="M98 66 H124" opacity="0.4" />

      <rect x="132" y="34" width="66" height="52" rx="6" fill="rgba(255,255,255,0.95)" />
      <path d="M144 50 H184" opacity="0.65" />
      <path d="M144 60 H176" opacity="0.5" />
      <path d="M144 70 H164" opacity="0.4" />

      {/* Front folder flap */}
      <path
        d="M60 88 H220 L212 142 Q211 148 204 148 H76 Q69 148 68 142 Z"
        fill="rgba(255,255,255,0.82)"
      />
      {/* Status indicator line */}
      <circle cx="96" cy="118" r="4" opacity="0.65" />
      <path d="M108 118 H182" opacity="0.5" />
      <path d="M236 66 V72 M233 69 H239" opacity="0.5" />
      <path d="M48 56 V62 M45 59 H51" opacity="0.4" />
    </svg>
  );
}
