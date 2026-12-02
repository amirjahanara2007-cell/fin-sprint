import type { BehavioralVector } from '../game/types';

interface EquityCurveChartProps {
  history: number[];
}

export function EquityCurveChart({ history }: EquityCurveChartProps) {
  const width = 340;
  const height = 112;
  const padX = 14;
  const padY = 14;

  const minVal = Math.min(82, ...history) - 8;
  const maxVal = Math.max(135, ...history) + 8;
  const range = Math.max(1, maxVal - minVal);

  const points = history.map((val, idx) => {
    const x =
      history.length === 1
        ? padX
        : padX + (idx / Math.max(12, history.length - 1)) * (width - padX * 2);
    const y = height - padY - ((val - minVal) / range) * (height - padY * 2);
    return { x, y, val };
  });

  const baselineY = height - padY - ((100 - minVal) / range) * (height - padY * 2);
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  const latest = points[points.length - 1];
  const strokeColor = latest.val >= 100 ? '#10B981' : '#2DD4BF';

  return (
    <div className="w-full" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-28 overflow-visible"
        role="img"
        aria-label="نمودار زنده مسیر سرمایه"
      >
        <defs>
          <linearGradient id="equityGradEmerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        <line
          x1={padX}
          y1={baselineY}
          x2={width - padX}
          y2={baselineY}
          stroke="#6EE7B7"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <text
          x={width - padX - 2}
          y={baselineY - 5}
          textAnchor="end"
          fill="#6EE7B7"
          fillOpacity="0.72"
          fontSize="9"
          fontFamily="JetBrains Mono"
        >
          100B START
        </text>

        {areaPath && <path d={areaPath} fill="url(#equityGradEmerald)" />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={i === points.length - 1 ? 4.5 : 2.3}
            fill={i === points.length - 1 ? '#ECFDF5' : strokeColor}
            stroke={i === points.length - 1 ? strokeColor : 'none'}
            strokeWidth={i === points.length - 1 ? 2 : 0}
          />
        ))}
      </svg>
    </div>
  );
}

interface BehavioralRadarChartProps {
  userVector: BehavioralVector;
  personaVector?: BehavioralVector;
  personaColor?: string;
}

export function BehavioralRadarChart({
  userVector,
  personaVector,
  personaColor = '#2DD4BF',
}: BehavioralRadarChartProps) {
  const cx = 190;
  const cy = 118;
  const maxR = 68;

  const toPoints = (vec: BehavioralVector) => {
    const rTop = (vec.horizon / 100) * maxR;
    const rRight = (vec.risk / 100) * maxR;
    const rBottom = (vec.resilience / 100) * maxR;
    const rLeft = (vec.independence / 100) * maxR;
    return {
      poly: `${cx},${cy - rTop} ${cx + rRight},${cy} ${cx},${cy + rBottom} ${cx - rLeft},${cy}`,
      top: [cx, cy - rTop] as const,
      right: [cx + rRight, cy] as const,
      bottom: [cx, cy + rBottom] as const,
      left: [cx - rLeft, cy] as const,
    };
  };

  const user = toPoints(userVector);
  const target = personaVector ? toPoints(personaVector) : null;

  return (
    <div className="w-full flex justify-center" dir="ltr">
      <svg
        viewBox="0 0 380 236"
        className="w-full max-w-[350px] h-auto"
        role="img"
        aria-label="نمودار راداری چهار بعدی شخصیت مالی"
      >
        {[1, 0.66, 0.33].map((ratio) => (
          <polygon
            key={ratio}
            points={`${cx},${cy - maxR * ratio} ${cx + maxR * ratio},${cy} ${cx},${cy + maxR * ratio} ${cx - maxR * ratio},${cy}`}
            fill="none"
            stroke="rgba(52,211,153,0.22)"
            strokeWidth="1"
          />
        ))}

        <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
        <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />

        {target && (
          <polygon
            points={target.poly}
            fill={personaColor}
            fillOpacity="0.11"
            stroke={personaColor}
            strokeOpacity="0.72"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
        )}

        <polygon
          points={user.poly}
          fill="rgba(16, 185, 129, 0.28)"
          stroke="#34D399"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        <circle cx={user.top[0]} cy={user.top[1]} r="4" fill="#34D399" />
        <circle cx={user.right[0]} cy={user.right[1]} r="4" fill="#FB7185" />
        <circle cx={user.bottom[0]} cy={user.bottom[1]} r="4" fill="#A78BFA" />
        <circle cx={user.left[0]} cy={user.left[1]} r="4" fill="#2DD4BF" />

        <text x={cx} y="24" textAnchor="middle" fill="#6EE7B7" fontSize="11.5" fontWeight="700">
          افق بلندمدت · {userVector.horizon}%
        </text>
        <text x="322" y={cy - 4} textAnchor="middle" fill="#FDA4AF" fontSize="11.5" fontWeight="700">
          جسارت ریسک
        </text>
        <text x="322" y={cy + 14} textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="800" fontFamily="JetBrains Mono">
          {userVector.risk}%
        </text>
        <text x={cx} y="218" textAnchor="middle" fill="#DDD6FE" fontSize="11.5" fontWeight="700">
          پادشکنندگی · {userVector.resilience}%
        </text>
        <text x="58" y={cy - 4} textAnchor="middle" fill="#99F6E4" fontSize="11.5" fontWeight="700">
          استقلال فکری
        </text>
        <text x="58" y={cy + 14} textAnchor="middle" fill="#99F6E4" fontSize="11" fontWeight="800" fontFamily="JetBrains Mono">
          {userVector.independence}%
        </text>
      </svg>
    </div>
  );
}
