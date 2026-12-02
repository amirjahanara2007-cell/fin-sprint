import { motion } from 'motion/react';
import type { ReactionKind, SceneKey } from '../game/types';

interface SceneArtworkProps {
  scene: SceneKey;
}

export function SceneArtwork({ scene }: SceneArtworkProps) {
  return (
    <div className="relative w-full h-44 sm:h-52 rounded-2xl bg-[#050E0A] border border-emerald-500/20 overflow-hidden flex items-center justify-center select-none shadow-inner">
      {/* Money-green private vault atmospheric grid */}
      <div
        className="absolute inset-0 opacity-60 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.2), transparent 66%), linear-gradient(rgba(52,211,153,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.045) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px, 28px 28px',
        }}
      />

      {/* Precision platinum-emerald corner reticles */}
      <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-emerald-400/45 pointer-events-none" />
      <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-emerald-400/45 pointer-events-none" />
      <span className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-emerald-400/45 pointer-events-none" />
      <span className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-emerald-400/45 pointer-events-none" />

      <motion.div
        key={scene}
        initial={{ opacity: 0.25, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full h-full flex items-center justify-center p-3"
      >
        {renderSceneSvg(scene)}
      </motion.div>
    </div>
  );
}

function renderSceneSvg(scene: SceneKey) {
  switch (scene) {
    case 'trading_floor_rep':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <defs>
            <linearGradient id="emeraldCrown" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect x="30" y="132" width="360" height="12" rx="4" fill="#0D2219" stroke="#34D399" strokeOpacity="0.35" />
          {[72, 178, 284].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y={i === 1 ? 30 : 48}
                width={i === 1 ? 84 : 66}
                height={i === 1 ? 74 : 58}
                rx="8"
                fill="#07150F"
                stroke={i === 1 ? '#34D399' : '#1E3A2F'}
                strokeWidth={i === 1 ? 2.2 : 1.4}
              />
              <line x1={x + (i === 1 ? 42 : 33)} y1={i === 1 ? 104 : 106} x2={x + (i === 1 ? 42 : 33)} y2="132" stroke="#1E3A2F" strokeWidth="4" />
            </g>
          ))}
          <motion.path
            d="M190 88 L206 72 L220 79 L236 52 L250 46"
            fill="none"
            stroke="#34D399"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <motion.circle
            cx="250"
            cy="46"
            r="4.5"
            fill="#ECFDF5"
            animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <rect x="86" y="64" width="38" height="24" rx="4" fill="#10B981" fillOpacity="0.16" stroke="#34D399" strokeWidth="1.5" />
          <path d="M98 76 L104 82 L114 70" stroke="#6EE7B7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <polygon points="318,58 308,76 317,76 312,95 329,72 319,72" fill="#2DD4BF" />
          <motion.path
            d="M206 20 L213 10 L220 18 L227 10 L234 20 Z"
            fill="url(#emeraldCrown)"
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
          />
        </svg>
      );

    case 'summit_gavel':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <polygon points="150,0 270,0 325,180 95,180" fill="#10B981" fillOpacity="0.08" />
          <rect x="148" y="128" width="124" height="32" rx="6" fill="#0B1E16" stroke="#34D399" strokeOpacity="0.4" />
          <motion.g
            animate={{ rotate: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
            style={{ originX: '210px', originY: '95px' }}
          >
            <path d="M180 42 H240 L232 90 C229 105 191 105 188 90 Z" fill="#059669" stroke="#A7F3D0" strokeWidth="2" />
            <path d="M180 52 H164 C157 52 157 76 184 76" fill="none" stroke="#34D399" strokeWidth="3.5" />
            <path d="M240 52 H256 C263 52 263 76 236 76" fill="none" stroke="#34D399" strokeWidth="3.5" />
            <rect x="200" y="102" width="20" height="16" fill="#047857" />
            <rect x="184" y="116" width="52" height="10" rx="3" fill="#065F46" />
          </motion.g>
          <g>
            <circle cx="88" cy="86" r="24" fill="#10B981" fillOpacity="0.14" stroke="#34D399" strokeWidth="2" />
            <text x="88" y="92" textAnchor="middle" fill="#A7F3D0" fontSize="14" fontWeight="800" fontFamily="JetBrains Mono">15B</text>
          </g>
          <motion.g animate={{ scale: [1, 1.07, 1] }} transition={{ repeat: Infinity, duration: 2.2 }}>
            <circle cx="332" cy="86" r="28" fill="#14B8A6" fillOpacity="0.16" stroke="#2DD4BF" strokeWidth="2" strokeDasharray="4 3" />
            <text x="332" y="92" textAnchor="middle" fill="#99F6E4" fontSize="14" fontWeight="800" fontFamily="JetBrains Mono">60B?</text>
          </motion.g>
        </svg>
      );

    case 'lp_shock':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <g fill="#0D2219" stroke="#34D399" strokeOpacity="0.3" strokeWidth="1.2">
            <rect x="52" y="76" width="24" height="76" />
            <polygon points="96,26 105,70 112,152 80,152 87,70" fill="#0A1E15" stroke="#34D399" />
            <rect x="122" y="64" width="28" height="88" />
          </g>
          <path d="M135 66 Q210 24 276 62" fill="none" stroke="#64748B" strokeWidth="2" strokeDasharray="5 5" />
          <motion.g animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
            <rect x="256" y="42" width="116" height="94" rx="10" fill="#0B1914" stroke="#94A3B8" strokeWidth="1.8" />
            <line x1="274" y1="68" x2="352" y2="68" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
            <line x1="274" y1="84" x2="334" y2="84" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            <circle cx="314" cy="112" r="12" fill="none" stroke="#FB7185" strokeWidth="2.5" />
            <line x1="308" y1="112" x2="320" y2="112" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'arbitration_vault':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="136" y="24" width="148" height="132" rx="18" fill="#091A13" stroke="#34D399" strokeWidth="2.4" />
          <rect x="148" y="36" width="124" height="108" rx="12" fill="#050E0A" stroke="#1E3A2F" strokeWidth="1.5" />
          <motion.g
            animate={{ rotate: [0, 120, 120, 240, 240, 360] }}
            transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
            style={{ originX: '210px', originY: '90px' }}
          >
            <circle cx="210" cy="90" r="34" fill="none" stroke="#34D399" strokeWidth="3.5" />
            <line x1="210" y1="56" x2="210" y2="124" stroke="#34D399" strokeWidth="3" />
            <line x1="176" y1="90" x2="244" y2="90" stroke="#34D399" strokeWidth="3" />
            <circle cx="210" cy="90" r="10" fill="#10B981" stroke="#ECFDF5" strokeWidth="2" />
          </motion.g>
          <motion.text
            x="66"
            y="84"
            fill="#6EE7B7"
            fontSize="16"
            fontWeight="800"
            fontFamily="JetBrains Mono"
            animate={{ y: [88, 76, 88], opacity: [0.65, 1, 0.65] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
          >
            +25B
          </motion.text>
          <motion.text
            x="306"
            y="108"
            fill="#CBD5E1"
            fontSize="13"
            fontWeight="800"
            fontFamily="JetBrains Mono"
            animate={{ y: [112, 98, 112], opacity: [0.65, 1, 0.65] }}
            transition={{ repeat: Infinity, duration: 2.9, delay: 0.4 }}
          >
            VAULT
          </motion.text>
        </svg>
      );

    case 'whipsaw_tape':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="28" y="20" width="364" height="140" rx="12" fill="#06120D" stroke="#1E3A2F" strokeWidth="1.5" />
          {[50, 90, 130].map((y) => (
            <line key={y} x1="40" y1={y} x2="380" y2={y} stroke="#132A20" strokeDasharray="4 4" />
          ))}
          {[
            { x: 64, top: 82, h: 36, up: true },
            { x: 100, top: 54, h: 48, up: false },
            { x: 136, top: 44, h: 52, up: true },
            { x: 172, top: 76, h: 58, up: false },
            { x: 208, top: 48, h: 42, up: true },
            { x: 244, top: 38, h: 66, up: false },
            { x: 280, top: 64, h: 44, up: true },
            { x: 316, top: 50, h: 54, up: false },
            { x: 352, top: 42, h: 46, up: true },
          ].map((c, idx) => (
            <motion.g
              key={c.x}
              initial={{ opacity: 0, scaleY: 0.25 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
            >
              <line x1={c.x} y1={c.top - 12} x2={c.x} y2={c.top + c.h + 12} stroke={c.up ? '#10B981' : '#FB7185'} strokeWidth="2" />
              <rect x={c.x - 8} y={c.top} width="16" height={c.h} rx="2" fill={c.up ? '#10B981' : '#FB7185'} />
            </motion.g>
          ))}
        </svg>
      );

    case 'risk_prism':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <line x1="40" y1="92" x2="178" y2="92" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />
          <motion.line x1="242" y1="84" x2="380" y2="46" stroke="#34D399" strokeWidth="3.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
          <motion.line x1="242" y1="92" x2="380" y2="92" stroke="#2DD4BF" strokeWidth="3.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.1 }} />
          <motion.line x1="242" y1="100" x2="380" y2="138" stroke="#94A3B8" strokeWidth="3.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.2 }} />
          <polygon points="210,32 262,136 158,136" fill="#0A1E15" stroke="#34D399" strokeWidth="3" strokeLinejoin="round" />
          <text x="210" y="114" textAnchor="middle" fill="#ECFDF5" fontSize="34" fontWeight="900">?</text>
          <text x="344" y="38" fill="#6EE7B7" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">GROWTH</text>
          <text x="342" y="156" fill="#CBD5E1" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">SHIELD</text>
        </svg>
      );

    case 'inflation_tsunami':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <motion.path
            d="M42 142 Q145 138 220 96 T374 28"
            fill="none"
            stroke="#34D399"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9 }}
          />
          <polygon points="374,28 354,30 368,45" fill="#34D399" />
          <rect x="64" y="42" width="118" height="54" rx="8" fill="#0B1D15" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="123" y="66" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">INFLATION</text>
          <text x="123" y="84" textAnchor="middle" fill="#6EE7B7" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono">HEDGE WAVE</text>
          <g transform="translate(270, 112)">
            <polygon points="10,28 24,8 78,8 92,28" fill="#059669" stroke="#A7F3D0" strokeWidth="1.5" />
            <polygon points="24,8 34,-6 68,-6 78,8" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'boardroom_crossroads':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <path d="M210 156 V96 L108 46" fill="none" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M210 96 V38" fill="none" stroke="#2DD4BF" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M210 96 L312 46" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="108" cy="46" r="14" fill="#0D1F18" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="210" cy="38" r="16" fill="#08241C" stroke="#2DD4BF" strokeWidth="2.5" />
          <circle cx="312" cy="46" r="14" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
          <text x="108" y="50" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">FIX</text>
          <text x="210" y="42" textAnchor="middle" fill="#99F6E4" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">CARRY</text>
          <text x="312" y="50" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="800" fontFamily="JetBrains Mono">EQTY</text>
          <motion.circle cx="210" cy="152" r="7" fill="#34D399" animate={{ scale: [1, 1.35, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
        </svg>
      );

    case 'sovereign_mandate':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="86" y="138" width="248" height="14" rx="3" fill="#0C2118" stroke="#34D399" strokeOpacity="0.45" />
          <polygon points="210,24 94,62 326,62" fill="#091912" stroke="#34D399" strokeWidth="2" />
          {[120, 174, 228, 282].map((x) => (
            <rect key={x} x={x} y="62" width="18" height="76" fill="#06120D" stroke="#34D399" strokeOpacity="0.4" />
          ))}
          <motion.circle cx="210" cy="46" r="9" fill="#34D399" animate={{ opacity: [0.65, 1, 0.65] }} transition={{ repeat: Infinity, duration: 2.2 }} />
        </svg>
      );

    case 'asset_matrix':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <g transform="translate(210, 90)">
            <motion.circle r="54" fill="none" stroke="#10B981" strokeWidth="18" strokeDasharray="170 170" initial={{ rotate: -90 }} animate={{ rotate: 0 }} transition={{ duration: 0.9 }} />
            <circle r="54" fill="none" stroke="#2DD4BF" strokeWidth="18" strokeDasharray="105 235" strokeDashoffset="-170" />
            <circle r="54" fill="none" stroke="#CBD5E1" strokeWidth="18" strokeDasharray="65 275" strokeDashoffset="-275" />
            <circle r="32" fill="#050E0A" stroke="#1E3A2F" strokeWidth="1.5" />
            <text y="5" textAnchor="middle" fill="#A7F3D0" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono">100%</text>
          </g>
          <text x="68" y="64" fill="#6EE7B7" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">SAFE</text>
          <text x="64" y="128" fill="#99F6E4" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">CORE</text>
          <text x="318" y="94" fill="#E2E8F0" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">GROWTH</text>
        </svg>
      );

    case 'skyline_leverage':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="86" y="78" width="66" height="74" fill="#0D2018" stroke="#64748B" strokeWidth="2" />
          <path d="M104 94 H116 M124 94 H136 M104 112 H116 M124 112 H136" stroke="#475569" strokeWidth="4" />
          <path d="M174 104 H228" stroke="#34D399" strokeWidth="3" strokeDasharray="5 4" />
          <polygon points="234,104 222,97 222,111" fill="#34D399" />
          <motion.g initial={{ y: 12, opacity: 0.5 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.65 }}>
            <rect x="256" y="30" width="76" height="122" rx="4" fill="#082017" stroke="#34D399" strokeWidth="2.4" />
            {[46, 66, 86, 106, 126].map((y) => (
              <line key={y} x1="270" y1={y} x2="318" y2={y} stroke="#A7F3D0" strokeOpacity="0.65" strokeWidth="3" />
            ))}
            <text x="294" y="22" textAnchor="middle" fill="#6EE7B7" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono">3X ASSET</text>
          </motion.g>
        </svg>
      );

    case 'deep_tech_pitch':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="162" y="42" width="96" height="96" rx="14" fill="#06140E" stroke="#10B981" strokeWidth="2.5" />
          <rect x="184" y="64" width="52" height="52" rx="6" fill="#064E3B" stroke="#A7F3D0" strokeWidth="2" />
          <text x="210" y="95" textAnchor="middle" fill="#ECFDF5" fontSize="16" fontWeight="900" fontFamily="JetBrains Mono">AI</text>
          {[58, 78, 98, 118].map((y) => (
            <g key={y}>
              <line x1="120" y1={y} x2="162" y2={y} stroke="#34D399" strokeOpacity="0.65" strokeWidth="2" />
              <line x1="258" y1={y} x2="300" y2={y} stroke="#34D399" strokeOpacity="0.65" strokeWidth="2" />
            </g>
          ))}
          <text x="76" y="94" fill="#6EE7B7" fontSize="13" fontWeight="800" fontFamily="JetBrains Mono">20X?</text>
          <text x="314" y="94" fill="#CBD5E1" fontSize="12" fontWeight="800" fontFamily="JetBrains Mono">SEED</text>
        </svg>
      );

    case 'black_monday':
      return (
        <svg viewBox="0 0 420 180" className="w-full h-full max-w-[390px]" aria-hidden="true">
          <rect x="30" y="18" width="360" height="144" rx="12" fill="#0A1310" stroke="#FB7185" strokeOpacity="0.55" strokeWidth="2" />
          <motion.polyline
            points="48,40 108,52 162,46 218,98 274,88 332,142 368,148"
            fill="none"
            stroke="#FB7185"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1 }}
          />
          <polygon points="368,148 348,149 360,132" fill="#FB7185" />
          <text x="108" y="128" fill="#FDA4AF" fontSize="24" fontWeight="900" fontFamily="JetBrains Mono">-30%</text>
          <polygon points="282,28 266,56 279,56 271,82 296,50 282,50" fill="#34D399" />
        </svg>
      );
  }
}

export function ReactionEmblem({ kind }: { kind: ReactionKind }) {
  const palette: Record<ReactionKind, { bg: string; ring: string; icon: string }> = {
    bull_surge: { bg: 'rgba(16,185,129,0.16)', ring: '#10B981', icon: '#6EE7B7' },
    gold_vault: { bg: 'rgba(20,184,166,0.16)', ring: '#2DD4BF', icon: '#99F6E4' },
    fortress: { bg: 'rgba(52,211,153,0.14)', ring: '#34D399', icon: '#A7F3D0' },
    chess_master: { bg: 'rgba(148,163,184,0.16)', ring: '#94A3B8', icon: '#E2E8F0' },
    high_voltage: { bg: 'rgba(167,139,250,0.16)', ring: '#A78BFA', icon: '#DDD6FE' },
  };
  const colors = palette[kind];

  return (
    <motion.div
      initial={{ scale: 0.65, rotate: -8, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className="relative w-16 h-16 mx-auto flex items-center justify-center rounded-2xl border"
      style={{ backgroundColor: colors.bg, borderColor: `${colors.ring}66` }}
    >
      <svg viewBox="0 0 64 64" className="w-10 h-10" aria-hidden="true">
        {kind === 'bull_surge' && (
          <>
            <polyline points="10,46 24,34 34,40 52,16" fill="none" stroke={colors.icon} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="54,14 40,16 50,26" fill={colors.icon} />
          </>
        )}
        {kind === 'gold_vault' && (
          <>
            <rect x="12" y="14" width="40" height="36" rx="6" fill="none" stroke={colors.icon} strokeWidth="3.5" />
            <circle cx="32" cy="32" r="10" fill="none" stroke={colors.icon} strokeWidth="3" />
            <circle cx="32" cy="32" r="3" fill={colors.icon} />
          </>
        )}
        {kind === 'fortress' && (
          <>
            <path d="M32 8 L52 16 V32 C52 44 43 52 32 56 C21 52 12 44 12 32 V16 L32 8 Z" fill="none" stroke={colors.icon} strokeWidth="3.5" />
            <path d="M23 32 L29 38 L42 24" fill="none" stroke={colors.icon} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {kind === 'chess_master' && (
          <path
            d="M22 50 H44 V45 H40 L38 30 C44 26 44 17 35 14 L32 10 L29 14 C22 17 20 24 25 29 L22 45 H18 V50 Z"
            fill="none"
            stroke={colors.icon}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        )}
        {kind === 'high_voltage' && (
          <polygon points="36,8 16,36 31,36 26,56 48,27 33,27" fill={colors.icon} />
        )}
      </svg>
    </motion.div>
  );
}
