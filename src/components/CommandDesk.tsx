import { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Volume2,
  VolumeX,
  ArrowLeft,
  Home,
  MapPin,
  Radio,
  TrendingUp,
  Shield,
  Zap,
  Scale,
  CheckCircle2,
  Compass,
  UserCheck,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import { SPRINTS } from '../game/sprints';
import { formatPersianNumber, getInvestorRankTitle } from '../game/engine';
import type { GameState, SprintChoice } from '../game/types';
import { AssociationLogo } from './AssociationLogo';
import { SceneArtwork, ReactionEmblem } from './SceneArtwork';
import { EquityCurveChart } from './LiveCharts';
import { soundEngine } from '../utils/soundEngine';

interface CommandDeskProps {
  state: GameState;
  onSelectChoice: (choice: SprintChoice) => void;
  onAdvanceFeedback: () => void;
  onExitToTitle: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function CommandDesk({
  state,
  onSelectChoice,
  onAdvanceFeedback,
  onExitToTitle,
  onOpenScience,
  muted,
  onToggleMute,
}: CommandDeskProps) {
  const sprint = SPRINTS[state.currentSprintIndex];
  const investorRank = getInvestorRankTitle(state.runway, state.stability, state.alphaClout);
  const progressPct = Math.round(((state.currentSprintIndex + 1) / SPRINTS.length) * 100);

  // Keyboard controls: 1/2/3 to select a philosophy during playing, Enter/Space to continue after feedback
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.phase === 'playing' && sprint) {
        if (e.key === '1') {
          e.preventDefault();
          soundEngine.playReactionSound(sprint.choices[0].reaction);
          onSelectChoice(sprint.choices[0]);
        } else if (e.key === '2') {
          e.preventDefault();
          soundEngine.playReactionSound(sprint.choices[1].reaction);
          onSelectChoice(sprint.choices[1]);
        } else if (e.key === '3') {
          e.preventDefault();
          soundEngine.playReactionSound(sprint.choices[2].reaction);
          onSelectChoice(sprint.choices[2]);
        }
      } else if (state.phase === 'feedback') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          soundEngine.playSprintTransition();
          onAdvanceFeedback();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.phase, sprint, onSelectChoice, onAdvanceFeedback]);

  if (!sprint) return null;

  return (
    <div className="min-h-screen w-full flex flex-col px-4 sm:px-6 lg:px-8 py-4 max-w-[1440px] mx-auto">
      {/* Executive Command Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-emerald-500/15">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="w-10 h-10" />
          <div className="min-w-0">
            <div className="text-sm font-black text-white truncate">
              {ASSOCIATION_CONFIG.NAME}
            </div>
            <div className="text-[11px] text-emerald-400 font-semibold truncate">
              {sprint.actTitle}
            </div>
          </div>
        </div>

        {/* Clean 13-Sprint Progress Bar */}
        <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 max-w-md mx-auto">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="font-bold text-slate-300">
              پرونده {sprint.id} از {SPRINTS.length}
            </span>
            <span className="font-mono-num text-emerald-400 font-bold">{progressPct}%</span>
          </div>
          <div className="grid grid-cols-13 gap-1">
            {SPRINTS.map((item, idx) => {
              const done = idx < state.currentSprintIndex;
              const current = idx === state.currentSprintIndex;
              return (
                <div
                  key={item.id}
                  className={`h-1.5 rounded-full transition-all ${
                    done
                      ? 'bg-emerald-500'
                      : current
                        ? 'bg-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                        : 'bg-emerald-950/90 border border-emerald-500/20'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Utility Controls */}
        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'فعال کردن صدا' : 'قطع صدا'}
            aria-pressed={!muted}
            className="w-9 h-9 rounded-lg bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/20 text-emerald-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick();
              onExitToTitle();
            }}
            aria-label="بازگشت به صفحه اصلی"
            title="بازگشت به صفحه اصلی"
            className="w-9 h-9 rounded-lg bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Sovereign Market Tape Bar */}
      <div className="mt-3 mb-4 px-3.5 py-2 rounded-xl bg-[#07140E]/90 border border-emerald-500/15 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 text-xs">
        <div className="flex items-center gap-2 text-emerald-300 font-bold min-w-0">
          <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{sprint.breakingWire}</span>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono-num shrink-0" dir="ltr">
          <span className="text-slate-300">
            TEDPIX{' '}
            <strong className="text-white">{formatPersianNumber(state.market.tehranIndex)}</strong>{' '}
            <span className={state.market.tehranChangePct >= 0 ? 'text-emerald-400' : 'text-rose-300'}>
              {state.market.tehranChangePct >= 0 ? '+' : ''}
              {state.market.tehranChangePct}%
            </span>
          </span>
          <span className="text-slate-300 hidden sm:inline">
            XAU <strong className="text-white">${formatPersianNumber(state.market.goldOunce)}</strong>
          </span>
          <span className="text-slate-300 hidden md:inline">
            VIX <strong className="text-teal-300">{state.market.volatilityVix}</strong>
          </span>
        </div>
      </div>

      {/* Main 12-Col Command Desk Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right 8 cols: Active Dossier & Strategic Choices */}
        <section className="lg:col-span-8 bg-[#07140E]/95 border border-emerald-500/22 rounded-2xl p-4 sm:p-6 shadow-[0_24px_70px_-24px_rgba(16,185,129,0.22)]">
          {/* Scene header metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300/90">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{sprint.location}</span>
            </div>
            <span className="text-xs font-bold text-slate-400">
              تصمیم شماره {sprint.id} از {SPRINTS.length}
            </span>
          </div>

          {/* Animated SVG Tactical Scene */}
          <SceneArtwork scene={sprint.scene} />

          {/* Scenario Narrative */}
          <div className="mt-5">
            <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
              {sprint.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-200 leading-7 mt-2.5">
              {sprint.story}
            </p>
            <div className="mt-3.5 flex items-start gap-2 text-xs text-emerald-200/85 bg-emerald-500/[0.07] border-r-2 border-emerald-400 px-3.5 py-2.5 rounded-l-lg">
              <Compass className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-5">{sprint.executiveNote}</span>
            </div>
          </div>

          {/* 3 Equal-Dignity Investor Philosophy Choices (ZERO right/wrong cues) */}
          <div className="mt-5 space-y-3" role="group" aria-label="گزینه‌های استراتژیک پرونده">
            {sprint.choices.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                disabled={state.phase !== 'playing'}
                onMouseEnter={() => soundEngine.playHoverTick()}
                onClick={() => {
                  soundEngine.playReactionSound(choice.reaction);
                  onSelectChoice(choice);
                }}
                className="group w-full text-right p-4 sm:p-4.5 rounded-xl bg-[#040C08] hover:bg-[#0B1E16] border border-emerald-500/20 hover:border-emerald-400/65 transition-all duration-200 active:scale-[0.992] cursor-pointer disabled:opacity-60 disabled:cursor-default shadow-sm hover:shadow-[0_12px_32px_-12px_rgba(16,185,129,0.38)]"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/12 group-hover:bg-emerald-500 text-emerald-300 group-hover:text-[#03120B] border border-emerald-400/35 font-black text-base flex items-center justify-center shrink-0 transition-colors">
                    {choice.keyLabel}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-white group-hover:text-emerald-200 transition-colors">
                        {choice.title}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-400/90 whitespace-nowrap">
                        {choice.stanceTag}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-300/90 leading-6 mt-1.5">
                      {choice.description}
                    </p>
                  </div>

                  <span
                    className="hidden sm:flex w-6 h-6 rounded-md bg-white/[0.04] border border-emerald-500/15 text-[11px] font-mono-num text-slate-400 items-center justify-center shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Left 4 cols: Executive Partner Telemetry & Live Wealth Curve */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Executive Partner Plate */}
          <div className="bg-[#07140E]/95 border border-emerald-500/22 rounded-2xl p-4">
            <div className="flex items-center gap-3 pb-3.5 border-b border-emerald-500/15">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5 text-emerald-300" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">
                  {state.player?.fullName ?? 'شریک مدیر مهمان'}
                </div>
                <div className="text-xs font-bold text-emerald-400 truncate mt-0.5">
                  {investorRank}
                </div>
              </div>
            </div>

            {/* 3 Wealth Metrics */}
            <div className="grid grid-cols-3 gap-2.5 mt-3.5">
              <div className="bg-[#040B08] border border-emerald-500/15 rounded-xl p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                  <TrendingUp className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                  <span>نقدینگی</span>
                </div>
                <div className="text-base sm:text-lg font-black text-white font-mono-num mt-1" dir="ltr">
                  {state.runway}B
                </div>
              </div>

              <div className="bg-[#040B08] border border-emerald-500/15 rounded-xl p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                  <Shield className="w-3 h-3 text-teal-300" aria-hidden="true" />
                  <span>پایداری</span>
                </div>
                <div className="text-base sm:text-lg font-black text-white font-mono-num mt-1" dir="ltr">
                  {state.stability}%
                </div>
              </div>

              <div className="bg-[#040B08] border border-emerald-500/15 rounded-xl p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                  <Zap className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                  <span>نفوذ آلفا</span>
                </div>
                <div className="text-base sm:text-lg font-black text-white font-mono-num mt-1" dir="ltr">
                  {state.alphaClout}
                </div>
              </div>
            </div>
          </div>

          {/* Live Capital Trajectory */}
          <div className="bg-[#07140E]/95 border border-emerald-500/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-white">منحنی سرمایه‌ی صندوق</span>
              <span className="text-[11px] font-mono-num text-emerald-400" dir="ltr">
                {state.runway >= 100 ? `+${state.runway - 100}B` : `${state.runway - 100}B`}
              </span>
            </div>
            <EquityCurveChart history={state.equityHistory} />
          </div>

          {/* Decision Ledger */}
          <div className="bg-[#07140E]/95 border border-emerald-500/20 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold text-white">دفتر تصمیم‌های ثبت‌شده</span>
              <span className="text-[11px] text-slate-400 font-mono-num">
                {state.decisionLog.length} / {SPRINTS.length}
              </span>
            </div>

            {state.decisionLog.length === 0 ? (
              <p className="text-xs text-slate-400 leading-6 py-2">
                با ثبت اولین تصمیم، مکتب سرمایه‌گذاری تو در این دفتر ثبت می‌شود.
              </p>
            ) : (
              <ul className="space-y-2 max-h-52 overflow-y-auto pl-1">
                {state.decisionLog.slice(0, 6).map((entry) => (
                  <li
                    key={entry.sprintId}
                    className="p-2.5 rounded-xl bg-[#040B08] border border-emerald-500/12 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-200 truncate">
                        #{entry.sprintId} · {entry.choiceTitle}
                      </div>
                      <div className="text-[11px] text-emerald-400/85 truncate mt-0.5">
                        {entry.stanceTag}
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-black text-emerald-300 flex items-center justify-center shrink-0">
                      {entry.choiceKey}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>

      {/* Quiet Understated Footer */}
      <footer className="mt-6 pt-3.5 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>{ASSOCIATION_CONFIG.NAME}</span>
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
      </footer>

      {/* Non-Judgmental Senior Strategist Brief Modal (NO backdrop-blur!) */}
      {state.phase === 'feedback' && state.lastChoice && (
        <div
          className="fixed inset-0 z-50 bg-[#030806]/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="strategist-brief-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl bg-[#07150F] border border-emerald-500/35 rounded-3xl p-6 sm:p-7 shadow-[0_32px_90px_-20px_rgba(16,185,129,0.35)] text-right"
          >
            <ReactionEmblem kind={state.lastChoice.reaction} />

            <div className="text-center mt-4">
              <div className="text-xs font-extrabold text-emerald-400">
                مکتب انتخابی: {state.lastChoice.stanceTag}
              </div>
              <h2
                id="strategist-brief-title"
                className="text-lg sm:text-xl font-black text-white mt-1.5 leading-snug"
              >
                {state.lastChoice.headlineResult}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-7 mt-4 bg-[#040C08] border border-emerald-500/15 rounded-2xl p-4">
              {state.lastChoice.feedback}
            </p>

            {/* Balanced Gain vs Opportunity Trade-off Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              <div className="bg-emerald-500/[0.08] border border-emerald-400/25 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 mb-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>دستاورد این انتخاب</span>
                </div>
                <p className="text-xs text-slate-200 leading-5">{state.lastChoice.gainNote}</p>
              </div>

              <div className="bg-slate-400/[0.06] border border-slate-400/20 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-teal-200 mb-1.5">
                  <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>هزینه‌ی فرصت</span>
                </div>
                <p className="text-xs text-slate-300 leading-5">{state.lastChoice.tradeoffNote}</p>
              </div>
            </div>

            {/* Clean Neutral Portfolio Shift Summary */}
            <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-emerald-500/15 text-center">
              <div>
                <div className="text-[11px] text-slate-400">نقدینگی</div>
                <div className="text-sm font-black font-mono-num text-emerald-300 mt-0.5" dir="ltr">
                  {state.lastChoice.runwayDelta >= 0 ? '+' : ''}
                  {state.lastChoice.runwayDelta}B
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">پایداری پرتفوی</div>
                <div className="text-sm font-black font-mono-num text-teal-200 mt-0.5" dir="ltr">
                  {state.lastChoice.stabilityDelta >= 0 ? '+' : ''}
                  {state.lastChoice.stabilityDelta}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">نفوذ آلفا</div>
                <div className="text-sm font-black font-mono-num text-slate-200 mt-0.5" dir="ltr">
                  {state.lastChoice.alphaDelta >= 0 ? '+' : ''}
                  {state.lastChoice.alphaDelta}
                </div>
              </div>
            </div>

            <button
              type="button"
              data-advance="true"
              onClick={() => {
                soundEngine.playSprintTransition();
                onAdvanceFeedback();
              }}
              className="mt-5 w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-sm sm:text-base transition-all active:scale-[0.985] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {state.currentSprintIndex >= SPRINTS.length - 1
                  ? 'افشای کاریکاتور و کارنامه نهایی'
                  : 'پرونده‌ی بعدی'}
              </span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
