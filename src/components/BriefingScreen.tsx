import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Keyboard,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import { PERSONAS } from '../game/personas';
import type { PlayerProfile } from '../game/types';
import { AssociationLogo } from './AssociationLogo';
import { SceneArtwork } from './SceneArtwork';
import { soundEngine } from '../utils/soundEngine';

interface BriefingScreenProps {
  player: PlayerProfile | null;
  onStartMission: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const CHAPTERS = [
  { id: 0, label: '۱. داستان بازی' },
  { id: 1, label: '۲. آموزش اتاق فرمان' },
  { id: 2, label: '۳. ۴ محور و اسطوره‌ها' },
] as const;

export function BriefingScreen({
  player,
  onStartMission,
  onOpenScience,
  muted,
  onToggleMute,
}: BriefingScreenProps) {
  const [step, setStep] = useState(0);
  const firstName = player?.fullName?.split(' ')[0] ?? 'شریک مدیر';

  const handleNext = () => {
    if (step < CHAPTERS.length - 1) {
      soundEngine.playSprintTransition();
      setStep((s) => s + 1);
    } else {
      soundEngine.playExecutiveConfirm();
      onStartMission();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      soundEngine.playHoverTick();
      setStep((s) => s - 1);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-5 max-w-[1320px] mx-auto">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-500/15">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="w-10 h-10" />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black text-white truncate">
              {ASSOCIATION_CONFIG.NAME}
            </div>
            <div className="text-[11px] text-emerald-400 font-semibold truncate">
              اتاق توجیهی و آموزش پیش از شروع مأموریت
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playExecutiveConfirm();
              onStartMission();
            }}
            className="px-3.5 py-2 rounded-lg bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/20 text-xs font-bold text-slate-300 hover:text-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            رد کردن آموزش و شروع فوری
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'فعال کردن صدا' : 'قطع صدا'}
            aria-pressed={!muted}
            className="w-9 h-9 rounded-lg bg-[#08150F] hover:bg-[#10271D] border border-emerald-500/20 text-emerald-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main 3-Chapter Interactive Briefing & Tutorial Stage */}
      <main className="my-auto py-6">
        <div className="max-w-4xl mx-auto bg-[#07140E]/96 border border-emerald-500/28 rounded-3xl p-5 sm:p-8 shadow-[0_32px_90px_-24px_rgba(16,185,129,0.3)]">
          {/* Interactive Stepper */}
          <div className="grid grid-cols-3 gap-2.5 mb-6" role="tablist" aria-label="مراحل آموزش و داستان بازی">
            {CHAPTERS.map((ch) => {
              const active = step === ch.id;
              const passed = step > ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.playHoverTick();
                    setStep(ch.id);
                  }}
                  className={`px-3 py-3 rounded-xl text-center border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/18 border-emerald-400 text-white shadow-md shadow-emerald-500/15'
                      : passed
                        ? 'bg-emerald-500/[0.07] border-emerald-500/35 text-emerald-300'
                        : 'bg-[#040B08] border-emerald-500/12 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="chapter-story"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <SceneArtwork scene="trading_floor_rep" />

                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 mb-1.5">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>فصل اول · حکم انتصاب شریک مدیر</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
                    {firstName} عزیز، کلید صندوق ۱۰۰ میلیاردی از همین لحظه در دست توست!
                  </h1>
                  <p className="text-sm text-slate-200 leading-7 mt-3">
                    به‌تازگی به‌عنوان <strong className="text-emerald-300">«شریکِ مدیر»</strong> یک
                    صندوق سرمایه‌گذاری خصوصی و مستقل انتخاب شده‌ای. پشت میز اتاق فرمانِ تو،{' '}
                    <strong className="text-white">۱۰۰ میلیارد تومان نقدینگی عملیاتی</strong>،{' '}
                    <strong className="text-white">۵۰٪ پایداری پرتفوی</strong> و اعتبار حرفه‌ای‌ات قرار
                    دارد. از لحظه‌ی باز شدن زنگ بازار، در <strong className="text-emerald-300">۱۳ پرونده‌ی بحرانی و واقعی</strong>{' '}
                    — از تورم ناگهانی و سقوط دوشنبه سیاه گرفته تا فرصت‌های فناوری و شرط‌های تاریخی — باید
                    تصمیم نهایی را امضا کنی.
                  </p>
                </div>

                <div className="bg-emerald-500/[0.08] border border-emerald-400/25 rounded-2xl p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs sm:text-sm text-emerald-100 leading-6">
                    <strong className="font-black text-emerald-300 block mb-0.5">
                      مهم‌ترین قانون بازی: هیچ جواب «غلط» یا «درست مطلق» وجود ندارد!
                    </strong>
                    هر سه گزینه‌ی هر پرونده نماینده‌ی یک مکتب واقعی در دنیای سرمایه‌گذاری است. دنبال
                    «پاسخ کتابی» نباش؛ دقیقاً همان تصمیمی را بگیر که اگر پول واقعی خودت وسط بود می‌گرفتی تا
                    شخصیت مالی واقعی‌ات کشف شود.
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="chapter-tutorial"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 mb-1.5">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <span>فصل دوم · راهنمای میز فرمان و شاخص‌های زنده</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                    در طول ۱۳ پرونده چه چیزهایی روی میز تو تغییر می‌کند؟
                  </h2>
                  <p className="text-sm text-slate-300 leading-7 mt-2">
                    پس از هر تصمیم، استراتژیست ارشد صندوق بلافاصله اثر حرکت تو را روی سه شاخص کلیدی و
                    منحنی زنده‌ی سرمایه نمایش می‌دهد:
                  </p>
                </div>

                {/* 3 Visual KPI Tutorials */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-[#040C08] border border-emerald-500/22 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" aria-hidden="true" />
                        نقدینگی عملیاتی
                      </span>
                      <span className="text-sm font-black font-mono-num text-white" dir="ltr">
                        100B
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-6">
                      سرمایه‌ی در دسترس صندوق تو (شروع از ۱۰۰ میلیارد). رشد یا افت آن به‌صورت زنده روی
                      نمودار سرمایه ثبت می‌شود.
                    </p>
                  </div>

                  <div className="bg-[#040C08] border border-emerald-500/22 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-teal-200 flex items-center gap-1.5">
                        <Shield className="w-4 h-4" aria-hidden="true" />
                        پایداری پرتفوی
                      </span>
                      <span className="text-sm font-black font-mono-num text-white" dir="ltr">
                        50%
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-6">
                      ضربه‌گیر دفاعی تو در طوفان‌ها. تصمیم‌های محافظه‌کارانه و متوازن این سپر را قوی‌تر
                      می‌کنند.
                    </p>
                  </div>

                  <div className="bg-[#040C08] border border-emerald-500/22 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
                        <Zap className="w-4 h-4" aria-hidden="true" />
                        شاخص نفوذ آلفا
                      </span>
                      <span className="text-sm font-black font-mono-num text-white" dir="ltr">
                        50
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-6">
                      اعتبار و جسارت استراتژیک تو در تالار؛ نشان می‌دهد چقدر با اراده و استقلال پشت تصمیم‌هایت
                      می‌ایستی.
                    </p>
                  </div>
                </div>

                {/* How each sprint works */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-[#040C08] border border-emerald-500/18 rounded-2xl p-4 flex items-start gap-3">
                    <Scale className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-extrabold text-white mb-1">
                        گزارش شفافِ «دستاورد» در برابر «هزینه‌ی فرصت»
                      </div>
                      <p className="text-xs text-slate-300 leading-6">
                        بعد از هر انتخاب، می‌بینی با آن سبک دقیقاً چه مزیتی به دست آوردی و در عوض چه
                        فرصتی را آگاهانه کنار گذاشتی.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#040C08] border border-emerald-500/18 rounded-2xl p-4 flex items-start gap-3">
                    <Keyboard className="w-5 h-5 text-teal-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-extrabold text-white mb-1">
                        انتخاب سریع با کلیک یا کیبورد
                      </div>
                      <p className="text-xs text-slate-300 leading-6">
                        روی هر کارت (الف، ب یا ج) کلیک کن یا در دسکتاپ کلیدهای{' '}
                        <strong className="font-mono-num text-emerald-300">1 / 2 / 3</strong> و برای
                        پرونده‌ی بعدی <strong className="font-mono-num text-emerald-300">Enter</strong> را بزن.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="chapter-legends"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 mb-1.5">
                    <Crown className="w-4 h-4" aria-hidden="true" />
                    <span>فصل سوم · ۴ بُعد شخصیت مالی و تالار اسطوره‌ها</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                    در پایان پرونده‌ی ۱۳، کارنامه‌ی اختصاصی با نام خودت صادر می‌شود
                  </h2>
                  <p className="text-sm text-slate-300 leading-7 mt-2">
                    موتور تحلیل رفتاری بر پایه‌ی ۴ ستون اصلی ذهن مالی تو را می‌سنجد و با ۶ چهره‌ی افسانه‌ای
                    تطبیق می‌دهد:
                  </p>
                </div>

                {/* 4 Axes Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { title: 'جسارت ریسک', desc: 'اشتها برای جهش‌های نامتقارن', accent: 'text-rose-300' },
                    { title: 'استقلال فکری', desc: 'تصمیم مستقل در برابر جو بازار', accent: 'text-teal-300' },
                    { title: 'افق بلندمدت', desc: 'صبر برای سود مرکب و زیرساخت', accent: 'text-emerald-300' },
                    { title: 'پادشکنندگی', desc: 'بهره‌برداری هوشمند از بحران‌ها', accent: 'text-violet-300' },
                  ].map((axis) => (
                    <div
                      key={axis.title}
                      className="bg-[#040C08] border border-emerald-500/18 rounded-xl p-3 text-right"
                    >
                      <div className={`text-xs font-black ${axis.accent}`}>{axis.title}</div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-5">{axis.desc}</p>
                    </div>
                  ))}
                </div>

                {/* 6 Famous Investor Caricature Strip */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {PERSONAS.map((persona) => (
                    <div
                      key={persona.id}
                      className="bg-[#040C08] border border-emerald-500/18 rounded-xl p-2 text-center"
                    >
                      <div className="w-full aspect-square rounded-lg overflow-hidden mb-1.5 bg-[#030906]">
                        <img
                          src={persona.imagePath}
                          alt={persona.nameFa}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover object-top ${persona.imageScaleClass}`}
                        />
                      </div>
                      <div className="text-[11px] font-black text-white truncate">{persona.nameFa}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-emerald-500/[0.08] border border-emerald-400/25 rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-emerald-100">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    در پایان می‌توانی کارنامه‌ی رسمی خودت را به همراه کاریکاتور و نمودار راداری به‌صورت{' '}
                    <strong className="text-white">عکس باکیفیت (PNG)</strong> دانلود کنی.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Navigation Controls */}
          <div className="mt-7 pt-5 border-t border-emerald-500/15 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={step === 0}
              className="px-4 py-3 rounded-xl bg-[#040C08] hover:bg-[#0D2118] border border-emerald-500/20 text-xs sm:text-sm font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>مرحله قبل</span>
            </button>

            <button
              type="button"
              data-briefing-next="true"
              onClick={handleNext}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-sm sm:text-base transition-all active:scale-[0.985] shadow-lg shadow-emerald-500/25 flex items-center gap-2 cursor-pointer"
            >
              <span>
                {step < CHAPTERS.length - 1
                  ? 'ادامه آموزش'
                  : 'ورود به پرونده‌ی اول و شروع اسپرینت'}
              </span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="pt-4 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>{ASSOCIATION_CONFIG.NAME}</span>
        <button
          type="button"
          onClick={onOpenScience}
          className="text-slate-500 hover:text-emerald-300 transition-colors underline underline-offset-4 cursor-pointer"
        >
          مبنای علمی آزمون
        </button>
      </footer>
    </div>
  );
}
