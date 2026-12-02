import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  User,
  IdCard,
  Send,
  ExternalLink,
  Volume2,
  VolumeX,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import { normalizeDigits, validateRegistration } from '../game/engine';
import type { PlayerProfile } from '../game/types';
import { AssociationLogo } from './AssociationLogo';
import { soundEngine } from '../utils/soundEngine';

interface RegistrationScreenProps {
  onComplete: (profile: PlayerProfile) => Promise<void> | void;
  onBack: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function RegistrationScreen({
  onComplete,
  onBack,
  onOpenScience,
  muted,
  onToggleMute,
}: RegistrationScreenProps) {
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [telegramOptIn, setTelegramOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; studentId?: string }>({});

  const normalizedDigitsOnly = normalizeDigits(studentId).replace(/\D/g, '');
  const digitCount = normalizedDigitsOnly.length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const result = validateRegistration(fullName, studentId);
    if (!result.valid) {
      setErrors({
        fullName: result.fullNameError,
        studentId: result.studentIdError,
      });
      soundEngine.playHoverTick();
      return;
    }

    setErrors({});
    setSubmitting(true);
    soundEngine.playExecutiveConfirm();
    try {
      await onComplete({
        fullName: result.sanitizedFullName,
        studentId: result.sanitizedStudentId,
        telegramOptIn,
        registeredAt: new Date().toISOString(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-5 max-w-[1280px] mx-auto">
      {/* Minimal Sovereign Top Strip */}
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-emerald-500/15">
        <div className="flex items-center gap-3 min-w-0">
          <AssociationLogo className="w-10 h-10" />
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black text-white truncate">
              {ASSOCIATION_CONFIG.NAME}
            </div>
            <div className="text-[11px] text-emerald-400/90 font-medium truncate">
              اسپرینت مالی · ثبت هویت شریک مدیر
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playHoverTick();
              onBack();
            }}
            className="px-3 py-2 rounded-lg bg-[#0A1812] hover:bg-[#10251C] border border-emerald-500/20 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>بازگشت</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'فعال کردن صدا' : 'قطع صدا'}
            aria-pressed={!muted}
            className="w-9 h-9 rounded-lg bg-[#0A1812] hover:bg-[#10251C] border border-emerald-500/20 text-emerald-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Executive Charter Registration Card */}
      <main className="my-auto py-8 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl bg-[#08140F]/95 border border-emerald-500/25 rounded-3xl p-6 sm:p-9 shadow-[0_32px_90px_-24px_rgba(16,185,129,0.28)] relative overflow-hidden"
        >
          {/* Subtle top emerald prestige accent glow */}
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-48 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 mb-6 border-b border-emerald-500/15">
              <AssociationLogo className="w-14 h-14" />
              <div>
                <p className="text-xs font-bold text-emerald-400 mb-1">
                  {ASSOCIATION_CONFIG.NAME}
                </p>
                <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  حکم ورود به اتاق فرمان سرمایه
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  هر دانشجو تنها یک‌بار در آزمون شرکت می‌کند؛ اگر قبلاً شرکت کرده‌ای، کارنامه‌ی قبلی‌ات نمایش داده می‌شود.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Full Name (Persian only) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="player-fullname"
                    className="block text-xs sm:text-sm font-bold text-slate-200"
                  >
                    نام و نام خانوادگی
                  </label>
                  <span className="text-[11px] text-emerald-400/85 font-medium">
                    الزاماً با حروف فارسی
                  </span>
                </div>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-emerald-400/80 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="player-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="مثلاً: سهیل نادری"
                    className={`w-full pr-10 pl-4 py-3.5 rounded-xl bg-[#040B08] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      errors.fullName
                        ? 'border-rose-400/70 focus:ring-rose-400/30'
                        : 'border-emerald-500/25 focus:border-emerald-400 focus:ring-emerald-500/25'
                    }`}
                  />
                </div>
                {errors.fullName && (
                  <p role="alert" className="text-xs text-rose-300 mt-1.5 font-medium">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Student ID (Exact 9 digits) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="player-student-id"
                    className="block text-xs sm:text-sm font-bold text-slate-200"
                  >
                    شماره دانشجویی
                  </label>
                  <span
                    className={`text-[11px] font-mono-num font-bold ${
                      digitCount === 9
                        ? 'text-emerald-400'
                        : digitCount > 9
                          ? 'text-rose-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {digitCount} / 9 رقم
                  </span>
                </div>
                <div className="relative">
                  <IdCard
                    className="w-4 h-4 text-emerald-400/80 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="player-student-id"
                    name="studentId"
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    dir="ltr"
                    value={studentId}
                    onChange={(e) => {
                      setStudentId(e.target.value);
                      if (errors.studentId) setErrors((prev) => ({ ...prev, studentId: undefined }));
                    }}
                    placeholder="401123456"
                    className={`w-full pr-10 pl-4 py-3.5 rounded-xl bg-[#040B08] border text-sm text-right font-mono-num text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      errors.studentId
                        ? 'border-rose-400/70 focus:ring-rose-400/30'
                        : 'border-emerald-500/25 focus:border-emerald-400 focus:ring-emerald-500/25'
                    }`}
                  />
                </div>
                {errors.studentId && (
                  <p role="alert" className="text-xs text-rose-300 mt-1.5 font-medium">
                    {errors.studentId}
                  </p>
                )}
              </div>

              {/* Strictly Optional Association Telegram Channel Invitation */}
              <div className="bg-[#05100B] border border-emerald-500/18 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                      <Send className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">
                        کانال تلگرام {ASSOCIATION_CONFIG.NAME}{' '}
                        <span className="text-xs font-semibold text-emerald-400/90">(اختیاری)</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-5">
                        عضویت در کانال کاملاً اختیاری است و برای شروع آزمون هیچ الزامی ندارد.
                      </p>
                    </div>
                  </div>

                  <a
                    href={ASSOCIATION_CONFIG.TELEGRAM_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      soundEngine.playCaricatureCue();
                      setTelegramOptIn(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>مشاهده کانال تلگرام</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <label className="flex items-center gap-2.5 pt-3 border-t border-emerald-500/10 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={telegramOptIn}
                    onChange={(e) => {
                      soundEngine.playHoverTick();
                      setTelegramOptIn(e.target.checked);
                    }}
                    className="sr-only peer"
                  />
                  <span className="w-5 h-5 rounded-md border border-emerald-400/45 bg-[#040B08] peer-checked:bg-emerald-500 peer-checked:border-emerald-400 flex items-center justify-center transition-colors shrink-0">
                    {telegramOptIn && <Check className="w-3.5 h-3.5 text-[#040B08] stroke-[3]" />}
                  </span>
                  <span className="text-xs text-slate-300">
                    مایل به عضویت و دریافت اخبار کارگاه‌ها و رویدادهای انجمن هستم (کاملاً اختیاری)
                  </span>
                </label>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-base transition-all active:scale-[0.985] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <span>
                    {submitting
                      ? 'در حال بررسی سوابق و ثبت اطلاعات...'
                      : 'تأیید و ورود به اتاق فرمان سرمایه'}
                  </span>
                  {!submitting && <ArrowLeft className="w-5 h-5" aria-hidden="true" />}
                </button>
                <p className="text-[11px] text-slate-400 mt-3 flex items-center justify-center gap-1.5 text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" aria-hidden="true" />
                  <span>اطلاعات شما صرفاً جهت ثبت کارنامه و برنامه‌ریزی رویدادهای انجمن استفاده می‌شود.</span>
                </p>
              </div>
            </form>
          </div>
        </motion.div>
      </main>

      {/* Quiet understated footer with subtle science reference */}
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
