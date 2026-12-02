import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Compass,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import { BRIEFING_SLIDES } from '../game/sprints';
import { PERSONAS } from '../game/personas';
import { AssociationLogo } from './AssociationLogo';
import { soundEngine } from '../utils/soundEngine';

interface TitleScreenProps {
  onStart: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function TitleScreen({
  onStart,
  onOpenScience,
  muted,
  onToggleMute,
}: TitleScreenProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (!autoRotate) return;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % PERSONAS.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [autoRotate]);

  const activeSlide = BRIEFING_SLIDES[slideIdx];
  const activeLegend = PERSONAS[spotlightIdx];

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-4 sm:py-5 max-w-[1380px] mx-auto">
      {/* Sovereign Association Header */}
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-emerald-500/15">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="w-11 h-11 sm:w-12 sm:h-12" />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black text-white truncate">
              {ASSOCIATION_CONFIG.NAME}
            </div>
            <div className="text-[11px] sm:text-xs text-emerald-400 font-semibold truncate">
              اسپرینت مالی | FinSprint — اتاق فرمان سرمایه
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'فعال کردن صدا' : 'قطع صدا'}
            aria-pressed={!muted}
            className="h-10 px-3.5 rounded-xl bg-[#08150F] hover:bg-[#0F241B] border border-emerald-500/25 text-xs font-bold text-emerald-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <span className="hidden sm:inline text-slate-400">صدا خاموش</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="hidden sm:inline">صدای استودیویی فعال</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Hero Stage */}
      <main className="my-auto py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
        {/* Right Column (7 cols): Charismatic Investor Narrative + Primary CTA */}
        <section className="lg:col-span-7 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 tracking-wide mb-3">
            <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>شبیه‌ساز تصمیم‌گیری سرمایه‌گذاری · ۱۳ پرونده‌ی واقعی · بدون جواب غلط</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black leading-[1.22] text-white tracking-tight">
            کلید صندوق <span className="money-gradient-text">۱۰۰ میلیاردی</span> در دست توست؛
            <br />
            امضای واقعیِ ذهن مالی‌ات چیست؟
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-7 mt-4 max-w-2xl">
            اینجا هیچ گزینه‌ی غلطی وجود ندارد. در ۱۳ پرونده‌ی حساسِ بازار، پشت میز یک سرمایه‌گذار
            مقتدر بنشین، با سبک واقعی خودت تصمیم بگیر و ببین کدام اسطوره‌ی دنیای سرمایه هم‌فکر و
            هم‌مسیر توست.
          </p>

          {/* 3-Chapter Interactive Briefing Switcher */}
          <div className="mt-6 bg-[#07140E]/92 border border-emerald-500/22 rounded-2xl p-4 sm:p-5 shadow-[0_24px_70px_-24px_rgba(16,185,129,0.28)]">
            <div className="grid grid-cols-3 gap-2 mb-4" role="tablist" aria-label="فصل‌های معرفی بازی">
              {BRIEFING_SLIDES.map((slide, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      soundEngine.playHoverTick();
                      setSlideIdx(idx);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-right border transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-400/55 text-white'
                        : 'bg-[#040B08]/70 border-emerald-500/10 text-slate-400 hover:text-slate-200 hover:border-emerald-500/25'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-emerald-400/90 truncate">
                      {slide.chapterLabel.split('·')[0]}
                    </div>
                    <div className="text-xs font-extrabold truncate mt-0.5">
                      {idx === 0 ? 'حکم انتصاب' : idx === 1 ? '۴ محور ذهن مالی' : 'تالار اسطوره‌ها'}
                    </div>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <h2 className="text-base sm:text-lg font-black text-white">
                  {activeSlide.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-6 mt-2">
                  {activeSlide.body}
                </p>

                <div className="mt-4 pt-3.5 border-t border-emerald-500/15 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs leading-6 text-emerald-100/90">
                    <strong className="font-extrabold text-emerald-300 ml-1">
                      {activeSlide.principleTitle}:
                    </strong>
                    {activeSlide.principleBody}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Primary Sovereign CTA */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={() => {
                soundEngine.playExecutiveConfirm();
                onStart();
              }}
              onMouseEnter={() => soundEngine.playHoverTick()}
              className="px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-base transition-all active:scale-[0.985] shadow-[0_14px_40px_-8px_rgba(16,185,129,0.55)] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
            >
              <span>ثبت‌نام و ورود به اتاق فرمان</span>
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-400/90 shrink-0" aria-hidden="true" />
                <span>۱۳ تصمیم واقعی</span>
              </span>
              <span className="text-emerald-500/35">|</span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400/90 shrink-0" aria-hidden="true" />
                <span>۶ کاریکاتور افسانه‌ای</span>
              </span>
            </div>
          </div>
        </section>

        {/* Left Column (5 cols): Interactive Famous Legend Caricature Spotlight */}
        <aside className="lg:col-span-5">
          <div className="bg-[#07140E]/92 border border-emerald-500/25 rounded-3xl p-4 sm:p-5 shadow-[0_28px_80px_-24px_rgba(16,185,129,0.32)]">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-emerald-500/15">
              <div>
                <div className="text-xs font-extrabold text-emerald-400">تالار اسطوره‌های سرمایه</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  کدام‌یک از این ۶ چهره هم‌سبک تو خواهد شد؟
                </div>
              </div>
              <span className="text-[11px] font-mono-num text-emerald-300/90" dir="ltr">
                {spotlightIdx + 1} / {PERSONAS.length}
              </span>
            </div>

            {/* Active Spotlight Caricature Frame */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLegend.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28 }}
                className="relative w-full aspect-[16/13] rounded-2xl overflow-hidden bg-[#040B08] border border-emerald-400/30"
              >
                <div className="w-full h-full animate-caricature-swagger">
                  <img
                    src={activeLegend.imagePath}
                    alt={`کاریکاتور ${activeLegend.nameFa}`}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top select-none ${activeLegend.imageScaleClass}`}
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B08] via-[#040B08]/80 to-transparent pointer-events-none" />

                <div className="absolute inset-x-0 bottom-0 p-4 text-right">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg sm:text-xl font-black text-white">
                      {activeLegend.nameFa}
                    </h3>
                    <span className="text-[11px] font-mono-num text-slate-300" dir="ltr">
                      {activeLegend.nameEn}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-300 mt-0.5">
                    {activeLegend.epithet}
                  </p>
                  <p className="text-[11px] text-slate-300/90 mt-1.5 line-clamp-1">
                    «{activeLegend.quotes[0]}»
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* 6 Interactive Caricature Thumbnails */}
            <div className="grid grid-cols-6 gap-2 mt-3.5">
              {PERSONAS.map((persona, idx) => {
                const isSelected = idx === spotlightIdx;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      setAutoRotate(false);
                      setSpotlightIdx(idx);
                      soundEngine.playCaricatureCue();
                    }}
                    title={persona.nameFa}
                    aria-label={`نمایش کاریکاتور ${persona.nameFa}`}
                    aria-pressed={isSelected}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-400 scale-[1.04] shadow-md shadow-emerald-500/30'
                        : 'border-emerald-500/15 opacity-70 hover:opacity-100 hover:border-emerald-400/45'
                    }`}
                  >
                    <img
                      src={persona.imagePath}
                      alt={persona.nameFa}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover object-top ${persona.imageScaleClass}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* Quiet Understated Footer with subtle Scientific Basis link */}
      <footer className="pt-4 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>{ASSOCIATION_CONFIG.NAME} · FinSprint</span>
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
    </div>
  );
}
