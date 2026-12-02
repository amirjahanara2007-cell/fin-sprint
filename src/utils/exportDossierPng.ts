import { ASSOCIATION_CONFIG } from '../config/integration';
import type { BehavioralVector, GameState, MatchResult, PersonaProfile } from '../game/types';

const ASSOCIATION_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="assocArrow" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#14532D" />
      <stop offset="55%" stop-color="#16A34A" />
      <stop offset="100%" stop-color="#22C55E" />
    </linearGradient>
    <clipPath id="gearInnerClip">
      <circle cx="60" cy="67" r="24.5" />
    </clipPath>
  </defs>
  <rect x="0" y="0" width="120" height="120" rx="22" fill="#F4F8F6" />
  <g fill="#0B120E">
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(0 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(36 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(72 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(108 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(144 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(180 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(216 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(252 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(288 60 67)" />
    <rect x="54.2" y="28" width="11.6" height="14" rx="2.2" transform="rotate(324 60 67)" />
    <circle cx="60" cy="67" r="33.5" />
  </g>
  <circle cx="60" cy="67" r="24.2" fill="#F8FAF9" />
  <g clip-path="url(#gearInnerClip)">
    <rect x="40" y="75" width="7.2" height="22" fill="#15803D" />
    <rect x="49.5" y="67" width="7.2" height="30" fill="#4ADE80" />
    <rect x="59" y="69" width="7.2" height="28" fill="#166534" />
    <rect x="68.5" y="60" width="7.2" height="37" fill="#4ADE80" />
    <rect x="78" y="54" width="7.2" height="43" fill="#15803D" />
  </g>
  <g fill="#090E0B">
    <path d="M51 35 H69 L66.5 41.5 H53.5 Z" />
    <rect x="53.5" y="42.5" width="13" height="2.6" rx="1" />
    <path d="M55.2 46 H64.8 L62.6 64.5 H57.4 Z" />
    <path d="M60 8 C66 15 69 20 67 27 C65.8 31 63 33.2 60 33.5 C54.5 33.2 51 28.5 52 22.5 C52.8 18 56 15 56 12 C56 15 58.2 15.5 58 13 C57.8 11 58.8 9.2 60 8 Z" />
  </g>
  <path d="M14 99 L51 60 L64 70 L95 36" fill="none" stroke="#F8FAF9" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round" />
  <polygon points="107,23 84,32 98,46" fill="#F8FAF9" stroke="#F8FAF9" stroke-width="3.5" stroke-linejoin="round" />
  <path d="M15 98 L51 60 L64 70 L94 37" fill="none" stroke="url(#assocArrow)" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" />
  <polygon points="105,25 85,33 97,45" fill="url(#assocArrow)" />
</svg>`;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapRtlText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRadar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  userVector: BehavioralVector,
  personaVector: BehavioralVector,
  personaColor: string,
): void {
  const toPts = (vec: BehavioralVector) => [
    [cx, cy - (vec.horizon / 100) * maxR],
    [cx + (vec.risk / 100) * maxR, cy],
    [cx, cy + (vec.resilience / 100) * maxR],
    [cx - (vec.independence / 100) * maxR, cy],
  ] as const;

  // Concentric diamond grids
  for (const ratio of [1, 0.66, 0.33]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - maxR * ratio);
    ctx.lineTo(cx + maxR * ratio, cy);
    ctx.lineTo(cx, cy + maxR * ratio);
    ctx.lineTo(cx - maxR * ratio, cy);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(52,211,153,0.24)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Axes
  ctx.beginPath();
  ctx.moveTo(cx, cy - maxR);
  ctx.lineTo(cx, cy + maxR);
  ctx.moveTo(cx - maxR, cy);
  ctx.lineTo(cx + maxR, cy);
  ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Persona dashed polygon
  const pPts = toPts(personaVector);
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  pPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fillStyle = `${personaColor}20`;
  ctx.fill();
  ctx.strokeStyle = `${personaColor}BB`;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // User emerald polygon
  const uPts = toPts(userVector);
  ctx.beginPath();
  uPts.forEach(([ux, uy], i) => (i === 0 ? ctx.moveTo(ux, uy) : ctx.lineTo(ux, uy)));
  ctx.closePath();
  ctx.fillStyle = 'rgba(16, 185, 129, 0.30)';
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const dotColors = ['#34D399', '#FB7185', '#A78BFA', '#2DD4BF'];
  uPts.forEach(([ux, uy], idx) => {
    ctx.beginPath();
    ctx.arc(ux, uy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = dotColors[idx];
    ctx.fill();
  });

  // Labels
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.font = '700 13px Vazirmatn, sans-serif';
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText(`افق بلندمدت · ${userVector.horizon}%`, cx, cy - maxR - 14);
  ctx.fillStyle = '#DDD6FE';
  ctx.fillText(`پادشکنندگی · ${userVector.resilience}%`, cx, cy + maxR + 24);

  ctx.fillStyle = '#FDA4AF';
  ctx.fillText('جسارت ریسک', cx + maxR + 54, cy - 4);
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.fillText(`${userVector.risk}%`, cx + maxR + 54, cy + 16);

  ctx.font = '700 13px Vazirmatn, sans-serif';
  ctx.fillStyle = '#99F6E4';
  ctx.fillText('استقلال فکری', cx - maxR - 54, cy - 4);
  ctx.font = '800 13px "JetBrains Mono", monospace';
  ctx.fillText(`${userVector.independence}%`, cx - maxR - 54, cy + 16);
  ctx.restore();
}

export interface ExportDossierOptions {
  state: GameState;
  match: MatchResult;
  selectedPersona: PersonaProfile;
  selectedSimilarity: number;
}

/**
 * Generates a crisp 2x Retina PNG screenshot of the investor's official dossier
 * directly on HTML5 Canvas — immune to Tailwind v4 oklch() incompatibilities.
 */
export async function exportDossierPng({
  state,
  match,
  selectedPersona,
  selectedSimilarity,
}: ExportDossierOptions): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with available fonts
    }
  }

  const width = 1440;
  const height = 960;
  const dpr = 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.scale(dpr, dpr);

  // 1. Sovereign money-green obsidian backdrop
  ctx.fillStyle = '#040A08';
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * 0.72, height * 0.12, 20, width * 0.72, height * 0.12, 760);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  glow.addColorStop(1, 'rgba(4, 10, 8, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle vault grid
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.045)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // 2. Main Sovereign Dossier Container Card
  const cardX = 36;
  const cardY = 32;
  const cardW = width - 72;
  const cardH = height - 64;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = '#07140E';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Load images in parallel
  const logoUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ASSOCIATION_LOGO_SVG)}`;
  const [logoImg, portraitImg] = await Promise.all([
    loadImage(logoUrl),
    loadImage(selectedPersona.imagePath),
  ]);

  // 3. Top Header Banner (RTL)
  const headerBottomY = 152;
  if (logoImg) {
    ctx.drawImage(logoImg, width - 134, 62, 66, 66);
  }

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  ctx.font = '800 15px Vazirmatn, sans-serif';
  ctx.fillStyle = '#34D399';
  ctx.fillText(ASSOCIATION_CONFIG.NAME, width - 152, 82);

  const playerName = state.player?.fullName ?? 'شریک مدیر مهمان';
  ctx.font = '900 28px Vazirmatn, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`پرونده‌ی اختصاصی ${playerName}`, width - 152, 114);

  const studentId = state.player?.studentId ?? '-';
  ctx.font = '600 14px Vazirmatn, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`شماره دانشجویی: ${studentId}   |   رتبه: ${match.investorTitle}`, width - 152, 140);
  ctx.restore();

  // Top-left match badge card
  drawRoundedRect(ctx, 68, 62, 270, 74, 18);
  ctx.fillStyle = '#040C08';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '600 13px Vazirmatn, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('هم‌سبک‌ترین اسطوره با تو', 318, 86);
  ctx.font = '900 23px Vazirmatn, sans-serif';
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText(selectedPersona.nameFa, 318, 120);
  ctx.restore();

  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${selectedSimilarity}%`, 88, 120);
  ctx.restore();

  // Header divider
  ctx.beginPath();
  ctx.moveTo(68, headerBottomY + 14);
  ctx.lineTo(width - 68, headerBottomY + 14);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 4. Right Column: Famous Caricature Portrait + Quote Box
  const portraitSize = 420;
  const portraitX = width - 68 - portraitSize;
  const portraitY = 192;

  ctx.save();
  drawRoundedRect(ctx, portraitX, portraitY, portraitSize, portraitSize, 22);
  ctx.clip();
  ctx.fillStyle = '#040B08';
  ctx.fillRect(portraitX, portraitY, portraitSize, portraitSize);

  if (portraitImg) {
    const zoom = selectedPersona.id === 'dalio' ? 1.15 : 1.04;
    const drawW = portraitSize * zoom;
    const drawH = (portraitImg.height / portraitImg.width) * drawW;
    const dx = portraitX - (drawW - portraitSize) / 2;
    const dy = portraitY - (zoom > 1.1 ? 16 : 4);
    ctx.drawImage(portraitImg, dx, dy, drawW, drawH);
  }

  // Bottom vignette inside portrait
  const vig = ctx.createLinearGradient(0, portraitY + portraitSize - 150, 0, portraitY + portraitSize);
  vig.addColorStop(0, 'rgba(4, 11, 8, 0)');
  vig.addColorStop(0.55, 'rgba(4, 11, 8, 0.80)');
  vig.addColorStop(1, 'rgba(4, 11, 8, 0.96)');
  ctx.fillStyle = vig;
  ctx.fillRect(portraitX, portraitY + portraitSize - 150, portraitSize, 150);

  // Similarity pill inside portrait
  drawRoundedRect(ctx, portraitX + portraitSize - 118, portraitY + 14, 104, 30, 9);
  ctx.fillStyle = 'rgba(4, 11, 8, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.font = '700 13px Vazirmatn, sans-serif';
  ctx.fillStyle = '#A7F3D0';
  ctx.fillText(`تطابق ${selectedSimilarity}%`, portraitX + portraitSize - 66, portraitY + 34);

  // Persona Name + English Name + Epithet
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '900 28px Vazirmatn, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(selectedPersona.nameFa, portraitX + portraitSize - 20, portraitY + portraitSize - 48);

  ctx.font = '700 15px Vazirmatn, sans-serif';
  ctx.fillStyle = selectedPersona.accentHex;
  ctx.fillText(selectedPersona.epithet, portraitX + portraitSize - 20, portraitY + portraitSize - 20);

  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(selectedPersona.nameEn, portraitX + 20, portraitY + portraitSize - 48);
  ctx.restore();

  // Portrait outer border
  drawRoundedRect(ctx, portraitX, portraitY, portraitSize, portraitSize, 22);
  ctx.strokeStyle = `${selectedPersona.accentHex}99`;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Quote box below portrait
  const quoteY = portraitY + portraitSize + 18;
  const quoteH = 128;
  drawRoundedRect(ctx, portraitX, quoteY, portraitSize, quoteH, 16);
  ctx.fillStyle = '#040C08';
  ctx.fill();
  ctx.strokeStyle = `${selectedPersona.accentHex}44`;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '600 15px Vazirmatn, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  const quoteLines = wrapRtlText(ctx, `«${selectedPersona.quotes[0]}»`, portraitSize - 40, 3);
  quoteLines.forEach((line, idx) => {
    ctx.fillText(line, portraitX + portraitSize - 20, quoteY + 38 + idx * 28);
  });
  ctx.restore();

  // 5. Left Column: Summary + 3 Insights + Radar & 4 Axes
  const leftX = 68;
  const leftW = portraitX - leftX - 36;

  // Subtitle + Pompian BIT
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '800 15px Vazirmatn, sans-serif';
  ctx.fillStyle = '#34D399';
  ctx.fillText('نتیجه‌ی رسمی تحلیل رفتاری تو', leftX + leftW, 212);

  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(selectedPersona.pompianBit, leftX, 212);

  // Summary paragraph
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '500 16px Vazirmatn, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  const summaryLines = wrapRtlText(ctx, selectedPersona.summary, leftW, 4);
  summaryLines.forEach((line, i) => {
    ctx.fillText(line, leftX + leftW, 248 + i * 28);
  });
  ctx.restore();

  // 3 Insight Cards
  const insightY = 374;
  const insightH = 128;
  const gap = 14;
  const boxW = (leftW - gap * 2) / 3;
  const insights = [
    { title: 'مزیت رقابتی', body: selectedPersona.powerEdge, color: '#6EE7B7' },
    { title: 'نقطه‌کور سبک', body: selectedPersona.blindspot, color: '#99F6E4' },
    { title: 'امضای حرکتی', body: selectedPersona.signatureMove, color: '#E2E8F0' },
  ];

  // Draw right-to-left so first card is rightmost
  insights.forEach((item, idx) => {
    const bx = leftX + (2 - idx) * (boxW + gap);
    drawRoundedRect(ctx, bx, insightY, boxW, insightH, 16);
    ctx.fillStyle = '#040C08';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.font = '800 14px Vazirmatn, sans-serif';
    ctx.fillStyle = item.color;
    ctx.fillText(item.title, bx + boxW - 16, insightY + 28);

    ctx.font = '500 12.5px Vazirmatn, sans-serif';
    ctx.fillStyle = '#CBD5E1';
    const lines = wrapRtlText(ctx, item.body, boxW - 32, 4);
    lines.forEach((l, li) => {
      ctx.fillText(l, bx + boxW - 16, insightY + 54 + li * 21);
    });
    ctx.restore();
  });

  // Radar & 4D Axis Panel
  const panelY = 520;
  const panelH = 270;
  drawRoundedRect(ctx, leftX, panelY, leftW, panelH, 20);
  ctx.fillStyle = '#040C08';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Radar on right half of panel
  drawRadar(
    ctx,
    leftX + leftW * 0.72,
    panelY + panelH / 2,
    78,
    match.userVector,
    selectedPersona.vector,
    selectedPersona.accentHex,
  );

  // 4 Axis bars on left half of panel
  const barAreaX = leftX + 28;
  const barAreaW = leftW * 0.41;
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '800 15px Vazirmatn, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('پروفایل ۴ بُعدی ذهن مالی تو', barAreaX + barAreaW, panelY + 38);
  ctx.restore();

  const axes = [
    { label: 'جسارت ریسک', val: match.userVector.risk, color: '#FB7185' },
    { label: 'استقلال فکری', val: match.userVector.independence, color: '#5EEAD4' },
    { label: 'افق بلندمدت', val: match.userVector.horizon, color: '#34D399' },
    { label: 'پادشکنندگی در بحران', val: match.userVector.resilience, color: '#A78BFA' },
  ];

  axes.forEach((ax, idx) => {
    const ay = panelY + 72 + idx * 48;
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.font = '600 13.5px Vazirmatn, sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(ax.label, barAreaX + barAreaW, ay);

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = '700 13.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${ax.val}%`, barAreaX, ay);
    ctx.restore();

    drawRoundedRect(ctx, barAreaX, ay + 10, barAreaW, 10, 5);
    ctx.fillStyle = '#062619';
    ctx.fill();

    const fillW = Math.max(10, (ax.val / 100) * barAreaW);
    drawRoundedRect(ctx, barAreaX + (barAreaW - fillW), ay + 10, fillW, 10, 5);
    ctx.fillStyle = ax.color;
    ctx.fill();
  });

  // 6. Bottom Sovereign Footer Strip inside Dossier
  const footerY = 832;
  ctx.beginPath();
  ctx.moveTo(68, footerY - 22);
  ctx.lineTo(width - 68, footerY - 22);
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = '700 15px Vazirmatn, sans-serif';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(
    `نقدینگی پایانی: ${state.runway}B     |     پایداری پرتفوی: ${state.stability}%     |     نفوذ آلفا: ${state.alphaClout}`,
    width - 68,
    footerY + 12,
  );

  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#34D399';
  ctx.fillText('FinSprint · @FMAISAIUST', 68, footerY + 12);
  ctx.restore();

  // Trigger clean file download via Blob URL (with DataURL fallback)
  const safeId = (state.player?.studentId || 'investor').replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `FinSprint-${safeId}-${selectedPersona.id}.png`;

  return new Promise<boolean>((resolve) => {
    const trigger = (href: string, revokeAfter: boolean) => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = href;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revokeAfter) {
        window.setTimeout(() => URL.revokeObjectURL(href), 2000);
      }
      resolve(true);
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (blob) {
          trigger(URL.createObjectURL(blob), true);
        } else {
          trigger(canvas.toDataURL('image/png'), false);
        }
      }, 'image/png');
    } else {
      trigger(canvas.toDataURL('image/png'), false);
    }
  });
}
