interface AssociationLogoProps {
  className?: string;
  framed?: boolean;
}

/**
 * Exact crisp vector emblem of انجمن علمی بازارهای مالی و سرمایه‌گذاری:
 * Industrial gear + rising torch with flame + 4 alternating green market bars + sharp ascending arrow.
 */
export function AssociationLogo({ className = 'w-11 h-11', framed = true }: AssociationLogoProps) {
  const svg = (
    <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="لوگوی انجمن علمی بازارهای مالی و سرمایه‌گذاری">
      <defs>
        <linearGradient id="assocArrow" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#14532D" />
          <stop offset="55%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
        <clipPath id="gearInnerClip">
          <circle cx="60" cy="67" r="24.5" />
        </clipPath>
      </defs>

      {/* 10-tooth industrial gear */}
      <g fill={framed ? '#0B120E' : '#E2E8F0'}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const angle = idx * 36;
          return (
            <rect
              key={angle}
              x="54.2"
              y="28"
              width="11.6"
              height="14"
              rx="2.2"
              transform={`rotate(${angle} 60 67)`}
            />
          );
        })}
        <circle cx="60" cy="67" r="33.5" />
      </g>

      {/* Inner circular cavity */}
      <circle cx="60" cy="67" r="24.2" fill={framed ? '#F8FAF9' : '#05100B'} />

      {/* 4 alternating green rising market bars clipped inside the gear */}
      <g clipPath="url(#gearInnerClip)">
        <rect x="40" y="75" width="7.2" height="22" fill="#15803D" />
        <rect x="49.5" y="67" width="7.2" height="30" fill="#4ADE80" />
        <rect x="59" y="69" width="7.2" height="28" fill="#166534" />
        <rect x="68.5" y="60" width="7.2" height="37" fill="#4ADE80" />
        <rect x="78" y="54" width="7.2" height="43" fill="#15803D" />
      </g>

      {/* Torch silhouette rising through top center */}
      <g fill={framed ? '#090E0B' : '#F1F5F9'}>
        {/* Torch bowl & handle */}
        <path d="M51 35 H69 L66.5 41.5 H53.5 Z" />
        <rect x="53.5" y="42.5" width="13" height="2.6" rx="1" />
        <path d="M55.2 46 H64.8 L62.6 64.5 H57.4 Z" />
        {/* Stylized twin-lick flame */}
        <path d="M60 8 C66 15 69 20 67 27 C65.8 31 63 33.2 60 33.5 C54.5 33.2 51 28.5 52 22.5 C52.8 18 56 15 56 12 C56 15 58.2 15.5 58 13 C57.8 11 58.8 9.2 60 8 Z" />
        <path d="M60.8 18 C63.2 21.5 64 25 62.6 28.5 C61.8 30.2 60.2 30.8 59.2 29.8 C58.2 28.8 58.6 26.2 59.8 24.4 C60.5 23.2 60.8 20.5 60.8 18 Z" fill={framed ? '#F8FAF9' : '#05100B'} fillOpacity="0.18" />
      </g>

      {/* Crisp cutout outline behind diagonal rising stock arrow */}
      <path
        d="M14 99 L51 60 L64 70 L95 36"
        fill="none"
        stroke={framed ? '#F8FAF9' : '#05100B'}
        strokeWidth="12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points="107,23 84,32 98,46"
        fill={framed ? '#F8FAF9' : '#05100B'}
        stroke={framed ? '#F8FAF9' : '#05100B'}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Signature bold green ascending stock arrow */}
      <path
        d="M15 98 L51 60 L64 70 L94 37"
        fill="none"
        stroke="url(#assocArrow)"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="105,25 85,33 97,45" fill="url(#assocArrow)" />
    </svg>
  );

  if (!framed) {
    return <div className={`shrink-0 ${className}`}>{svg}</div>;
  }

  return (
    <div
      className={`shrink-0 rounded-xl bg-[#F4F8F6] p-1 border border-emerald-400/50 shadow-md shadow-emerald-950/60 flex items-center justify-center ${className}`}
    >
      {svg}
    </div>
  );
}
