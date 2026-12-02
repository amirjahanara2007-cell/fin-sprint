import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Download,
  Volume2,
  VolumeX,
  Crown,
  Sparkles,
  AlertTriangle,
  Crosshair,
  CheckCircle2,
  CloudUpload,
  Send,
  ExternalLink,
  UserPlus,
  Lock,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import type { GameState, MatchResult, SheetSyncStatus } from '../game/types';
import { AssociationLogo } from './AssociationLogo';
import { CaricatureStage } from './CaricatureStage';
import { BehavioralRadarChart } from './LiveCharts';
import { soundEngine } from '../utils/soundEngine';

interface ResultScreenProps {
  state: GameState;
  match: MatchResult;
  sheetSyncStatus: SheetSyncStatus;
  isReturningUser?: boolean;
  onNewPlayer: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function ResultScreen({
  state,
  match,
  sheetSyncStatus,
  isReturningUser = false,
  onNewPlayer,
  onOpenScience,
  muted,
  onToggleMute,
}: ResultScreenProps) {
  const [selectedPersonaId, setSelectedPersonaId] = useState(match.persona.id);
  const [downloading, setDownloading] = useState(false);
  const dossierRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    soundEngine.playGrandFinaleFanfare();
  }, []);

  const selectedEntry =
    match.rankings.find((r) => r.persona.id === selectedPersonaId) ?? match.rankings[0];
  const selectedPersona = selectedEntry.persona;
  const isPrimaryMatch = selectedPersona.id === match.persona.id;

  const handleDownloadDossier = async () => {
    if (!dossierRef.current || downloading) return;
    setDownloading(true);
    soundEngine.playExecutiveConfirm();
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(dossierRef.current, {
        backgroundColor: '#040A08',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      const safeName = (state.player?.studentId || 'investor').replace(/[^a-zA-Z0-9_-]/g, '');
      link.download = `FinSprint-${safeName}-${match.persona.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      // Gracefully ignore export failures in constrained environments
    } finally {
      setDownloading(false);
    }
  };

  const axisRows = [
    { label: 'جسارت ریسک', value: match.userVector.risk, color: 'bg-rose-400' },
    { label: 'استقلال فکری', value: match.userVector.independence, color: 'bg-teal-300' },
    { label: 'افق بلندمدت', value: match.userVector.horizon, color: 'bg-emerald-400' },
    { label: 'پادشکنندگی در بحران', value: match.userVector.resilience, color: 'bg-violet-400' },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col px-4 sm:px-6 lg:px-10 py-5 max-w-[1380px] mx-auto">
      {/* Top Action Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-500/15">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="w-11 h-11" />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black text-white truncate">
              {ASSOCIATION_CONFIG.NAME}
            </div>
            <div className="text-[11px] text-emerald-400 font-semibold truncate">
              کارنامه‌ی رسمی تیپ سرمایه‌گذاری · FinSprint
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadDossier}
            disabled={downloading}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap shadow-md shadow-emerald-500/20"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{downloading ? 'در حال آماده‌سازی...' : 'دانلود کارنامه (PNG)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick();
              onNewPlayer();
            }}
            className="px-3.5 py-2.5 rounded-xl bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/25 text-xs sm:text-sm font-bold text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>ورود دانشجوی جدید</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'فعال کردن صدا' : 'قطع صدا'}
            aria-pressed={!muted}
            className="w-10 h-10 rounded-xl bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/25 text-emerald-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Returning-User Single-Attempt Notice */}
      {isReturningUser && (
        <div
          role="status"
          data-returning-banner="true"
          className="mt-5 px-4 py-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-400/40 flex items-center gap-3 text-xs sm:text-sm text-emerald-100"
        >
          <Lock className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
          <span>
            شما قبلاً با شماره‌ی دانشجویی{' '}
            <strong className="font-mono-num text-white" dir="ltr">
              {state.player?.studentId}
            </strong>{' '}
            در این آزمون شرکت کرده‌اید؛ هر فرد تنها یک‌بار مجاز به شرکت در آزمون است و نتیجه‌ی ثبت‌شده‌ی قبلی شما نمایش داده می‌شود.
          </span>
        </div>
      )}

      {/* Main Exportable Sovereign Dossier Card */}
      <motion.section
        ref={dossierRef}
        id="sovereign-dossier-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 bg-[#07140E]/96 border border-emerald-500/30 rounded-3xl p-5 sm:p-7 lg:p-8 shadow-[0_32px_90px_-24px_rgba(16,185,129,0.3)]"
      >
        {/* Personalized Certificate Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-emerald-500/15">
          <div className="flex items-center gap-3.5">
            <AssociationLogo className="w-12 h-12" />
            <div>
              <div className="text-xs font-extrabold text-emerald-400">
                {ASSOCIATION_CONFIG.NAME}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                پرونده‌ی اختصاصی {state.player?.fullName ?? 'شریک مدیر مهمان'}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                <span>
                  شماره دانشجویی:{' '}
                  <strong className="font-mono-num text-slate-200" dir="ltr">
                    {state.player?.studentId ?? '-'}
                  </strong>
                </span>
                <span className="text-emerald-500/40">|</span>
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                  {match.investorTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Match Callout */}
          <div className="bg-[#040C08] border border-emerald-400/30 rounded-2xl px-4 py-3 text-right shrink-0">
            <div className="text-[11px] text-slate-400">هم‌سبک‌ترین اسطوره با تو</div>
            <div className="flex items-baseline justify-between gap-4 mt-0.5">
              <span className="text-lg font-black text-emerald-300">{match.persona.nameFa}</span>
              <span className="text-base font-black font-mono-num text-white" dir="ltr">
                {match.similarity}%
              </span>
            </div>
          </div>
        </div>

        {/* 12-Col Caricature + Behavioral Analysis Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Right 5 cols: Animated Famous Caricature Stage */}
          <div className="lg:col-span-5">
            <CaricatureStage
              persona={selectedPersona}
              similarity={selectedEntry.similarity}
              isPrimaryMatch={isPrimaryMatch}
            />
          </div>

          {/* Left 7 cols: Deep Behavioral Profile + 4D Radar */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-400">
                  {isPrimaryMatch
                    ? 'نتیجه‌ی اصلی تحلیل رفتاری تو'
                    : `مقایسه با تیپ ${selectedPersona.nameFa}`}
                </span>
                <span className="text-xs font-mono-num text-slate-400" dir="ltr">
                  {selectedPersona.pompianBit} · {selectedPersona.pompianBitFa}
                </span>
              </div>

              <p className="text-sm sm:text-[15px] text-slate-200 leading-7 mt-2.5">
                {selectedPersona.summary}
              </p>
            </div>

            {/* 3 Executive Insights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#040C08] border border-emerald-500/20 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>مزیت رقابتی</span>
                </div>
                <p className="text-xs text-slate-300 leading-5">{selectedPersona.powerEdge}</p>
              </div>

              <div className="bg-[#040C08] border border-emerald-500/15 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-teal-200 mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>نقطه‌کور سبک</span>
                </div>
                <p className="text-xs text-slate-300 leading-5">{selectedPersona.blindspot}</p>
              </div>

              <div className="bg-[#040C08] border border-emerald-500/15 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200 mb-1.5">
                  <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>امضای حرکتی</span>
                </div>
                <p className="text-xs text-slate-300 leading-5">{selectedPersona.signatureMove}</p>
              </div>
            </div>

            {/* 4D Behavioral Radar + Axis Bars */}
            <div className="bg-[#040C08] border border-emerald-500/18 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7">
                <BehavioralRadarChart
                  userVector={match.userVector}
                  personaVector={selectedPersona.vector}
                  personaColor={selectedPersona.accentHex}
                />
              </div>

              <div className="md:col-span-5 space-y-3">
                <div className="text-xs font-extrabold text-white mb-1">
                  پروفایل ۴ بُعدی ذهن مالی تو
                </div>
                {axisRows.map((row) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-300">{row.label}</span>
                      <span className="font-mono-num font-bold text-white" dir="ltr">
                        {row.value}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-emerald-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{ width: `${row.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Sovereign Fund Snapshot + Google Sheets Sync Note */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-emerald-500/15 text-xs">
              <div className="flex flex-wrap items-center gap-4 text-slate-300">
                <span>
                  نقدینگی پایانی:{' '}
                  <strong className="font-mono-num text-emerald-300" dir="ltr">
                    {state.runway}B
                  </strong>
                </span>
                <span>
                  پایداری:{' '}
                  <strong className="font-mono-num text-teal-200" dir="ltr">
                    {state.stability}%
                  </strong>
                </span>
                <span>
                  نفوذ آلفا:{' '}
                  <strong className="font-mono-num text-white" dir="ltr">
                    {state.alphaClout}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                {sheetSyncStatus === 'synced' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300">نتیجه در گوگل شیت انجمن ثبت شد</span>
                  </>
                ) : sheetSyncStatus === 'syncing' ? (
                  <>
                    <CloudUpload className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>در حال ثبت کارنامه...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/75 shrink-0" />
                    <span>کارنامه ذخیره شد · آماده اتصال به گوگل شیت انجمن</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 6-Legend Hall of Fame Comparison Strip */}
      <section className="mt-6 bg-[#07140E]/90 border border-emerald-500/20 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-black text-white">
              رتبه‌بندی شباهت تو با ۶ اسطوره‌ی دنیای سرمایه
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              روی هر چهره کلیک کن تا کاریکاتور، جملات کلیدی و نمودار راداری‌اش را با خودت مقایسه کنی.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {match.rankings.map((item, idx) => {
            const active = item.persona.id === selectedPersona.id;
            return (
              <button
                key={item.persona.id}
                type="button"
                onClick={() => {
                  soundEngine.playCaricatureCue();
                  setSelectedPersonaId(item.persona.id);
                }}
                aria-pressed={active}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-[#040C08] border-emerald-500/15 hover:border-emerald-400/45'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                  <span
                    className="text-xs font-black font-mono-num text-emerald-300"
                    dir="ltr"
                  >
                    {item.similarity}%
                  </span>
                </div>
                <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#030906] mb-2.5 border border-emerald-500/15">
                  <img
                    src={item.persona.imagePath}
                    alt={item.persona.nameFa}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top ${item.persona.imageScaleClass}`}
                  />
                </div>
                <div className="text-xs font-black text-white truncate">{item.persona.nameFa}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                  {item.persona.pompianBitFa}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional Telegram Channel Strip if player hasn't opted in yet */}
      {!state.player?.telegramOptIn && (
        <div className="mt-5 bg-[#07140E]/90 border border-emerald-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">
                همراهی با {ASSOCIATION_CONFIG.NAME}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                اگر دوست داری در کارگاه‌های تحلیل بازار و رویدادهای بعدی شرکت کنی، عضو کانال تلگرام انجمن شو.
              </p>
            </div>
          </div>

          <a
            href={ASSOCIATION_CONFIG.TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>عضویت در کانال تلگرام</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Quiet Understated Footer */}
      <footer className="mt-8 pt-4 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>{ASSOCIATION_CONFIG.NAME}</span>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick();
              onNewPlayer();
            }}
            className="text-slate-400 hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ثبت‌نام کاربر جدید</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick();
              onOpenScience();
            }}
            className="text-slate-500 hover:text-emerald-300 transition-colors underline underline-offset-4 cursor-pointer"
          >
            مبنای علمی آزمون
          </button>
        </div>
      </footer>
    </div>
  );
}
