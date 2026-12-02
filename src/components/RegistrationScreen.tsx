import { useEffect, useState, type FormEvent } from 'react';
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
  Lock,
  Pencil,
  CheckCircle2,
  Loader2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { ASSOCIATION_CONFIG } from '../config/integration';
import { normalizeDigits, validateRegistration } from '../game/engine';
import type { PlayerProfile, StoredAttemptRecord } from '../game/types';
import { AssociationLogo } from './AssociationLogo';
import { soundEngine } from '../utils/soundEngine';
import { lookupPreviousAttempt } from '../utils/sheetSync';

interface RegistrationScreenProps {
  onCompleteNew: (profile: PlayerProfile) => void;
  onCompleteReturning: (record: StoredAttemptRecord, editedFullName?: string) => Promise<void> | void;
  onRetakeReturning: (profile: PlayerProfile) => void;
  onBack: () => void;
  onOpenScience: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function RegistrationScreen({
  onCompleteNew,
  onCompleteReturning,
  onRetakeReturning,
  onBack,
  onOpenScience,
  muted,
  onToggleMute,
}: RegistrationScreenProps) {
  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [telegramOptIn, setTelegramOptIn] = useState(false);

  const [checkingId, setCheckingId] = useState(false);
  const [existingRecord, setExistingRecord] = useState<StoredAttemptRecord | null>(null);
  const [returningMode, setReturningMode] = useState<'view' | 'retake'>('view');
  const [retakeConfirmed, setRetakeConfirmed] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ fullName?: string; studentId?: string; retake?: string }>({});

  const normalizedStudentId = normalizeDigits(studentId).replace(/\s+/g, '');
  const digitsOnly = normalizedStudentId.replace(/\D/g, '');
  const digitCount = digitsOnly.length;

  // Automatically check if this 9-digit Student ID already has a registered/completed profile
  useEffect(() => {
    if (!/^\d{9}$/.test(normalizedStudentId)) {
      setExistingRecord(null);
      setReturningMode('view');
      setRetakeConfirmed(false);
      setEditingName(false);
      setCheckingId(false);
      return;
    }

    let cancelled = false;
    setCheckingId(true);
    void lookupPreviousAttempt(normalizedStudentId).then((found) => {
      if (cancelled) return;
      setCheckingId(false);
      if (found) {
        setExistingRecord(found);
        setFullName(found.fullName);
        setReturningMode('view');
        setRetakeConfirmed(false);
        setEditingName(false);
        setErrors({});
      } else {
        setExistingRecord(null);
        setReturningMode('view');
        setRetakeConfirmed(false);
        setEditingName(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [normalizedStudentId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || checkingId) return;

    const result = validateRegistration(fullName, studentId);
    if (!result.valid) {
      setErrors({
        fullName: result.fullNameError,
        studentId: result.studentIdError,
      });
      soundEngine.playHoverTick();
      return;
    }

    if (existingRecord && returningMode === 'retake' && !retakeConfirmed) {
      setErrors({
        retake: 'لطفاً ابتدا تیک تأیید مسئولیت شرکت مجدد در آزمون را فعال کنید.',
      });
      soundEngine.playHoverTick();
      return;
    }

    setErrors({});
    setSubmitting(true);
    soundEngine.playExecutiveConfirm();

    try {
      const record = existingRecord ?? (await lookupPreviousAttempt(result.sanitizedStudentId));
      if (record) {
        if (returningMode === 'retake' && retakeConfirmed) {
          onRetakeReturning({
            fullName: result.sanitizedFullName,
            studentId: result.sanitizedStudentId,
            telegramOptIn: record.telegramOptIn || telegramOptIn,
            registeredAt: record.state.player?.registeredAt ?? new Date().toISOString(),
          });
          return;
        }
        const nameChanged =
          editingName && result.sanitizedFullName !== record.fullName
            ? result.sanitizedFullName
            : undefined;
        await onCompleteReturning(record, nameChanged);
        return;
      }

      onCompleteNew({
        fullName: result.sanitizedFullName,
        studentId: result.sanitizedStudentId,
        telegramOptIn,
        registeredAt: new Date().toISOString(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isReturning = Boolean(existingRecord);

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
      <main className="my-auto py-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl bg-[#08140F]/95 border border-emerald-500/25 rounded-3xl p-5 sm:p-7 shadow-[0_32px_90px_-24px_rgba(16,185,129,0.28)] relative overflow-hidden"
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-48 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pb-4 mb-5 border-b border-emerald-500/15">
              <AssociationLogo className="w-12 h-12" />
              <div>
                <p className="text-xs font-bold text-emerald-400 mb-0.5">
                  {ASSOCIATION_CONFIG.NAME}
                </p>
                <h1 className="text-lg sm:text-xl font-black text-white leading-snug">
                  حکم ورود به اتاق فرمان سرمایه
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  شماره‌ی دانشجویی شناسه‌ی یکتای توست؛ اگر قبلاً شرکت کرده‌ای، نام و کارنامه‌ی قبلی‌ات به‌صورت خودکار بازیابی می‌شود.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* 1. Student ID FIRST (Primary Identifier, Exact 9 digits) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="player-student-id"
                    className="block text-xs sm:text-sm font-bold text-slate-200"
                  >
                    شماره دانشجویی
                  </label>
                  <div className="flex items-center gap-2">
                    {editingName && (
                      <span className="text-[11px] text-emerald-300 font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        غیرقابل ویرایش
                      </span>
                    )}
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
                    disabled={editingName}
                    value={studentId}
                    onChange={(e) => {
                      setStudentId(e.target.value);
                      if (errors.studentId) setErrors((prev) => ({ ...prev, studentId: undefined }));
                    }}
                    placeholder="401123456"
                    className={`w-full pr-10 pl-10 py-3.5 rounded-xl bg-[#040B08] border text-sm text-right font-mono-num text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all disabled:opacity-65 disabled:cursor-not-allowed ${
                      errors.studentId
                        ? 'border-rose-400/70 focus:ring-rose-400/30'
                        : isReturning
                          ? 'border-emerald-400/60 focus:ring-emerald-500/25'
                          : 'border-emerald-500/25 focus:border-emerald-400 focus:ring-emerald-500/25'
                    }`}
                  />
                  {checkingId && (
                    <Loader2
                      className="w-4 h-4 text-emerald-400 animate-spin absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-label="در حال بررسی شماره دانشجویی"
                    />
                  )}
                  {!checkingId && isReturning && (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {errors.studentId && (
                  <p role="alert" className="text-xs text-rose-300 mt-1.5 font-medium">
                    {errors.studentId}
                  </p>
                )}
              </div>

              {/* Returning Student Auto-Detected Panel with View vs Retake Tabs */}
              {isReturning && existingRecord && (
                <div
                  data-existing-found="true"
                  className="bg-emerald-500/10 border border-emerald-400/35 rounded-2xl p-4 space-y-3.5"
                >
                  <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="انتخاب حالت ورود برای کاربر تکراری">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={returningMode === 'view'}
                      data-tab-view-result="true"
                      onClick={() => {
                        soundEngine.playHoverTick();
                        setReturningMode('view');
                        setErrors((prev) => ({ ...prev, retake: undefined }));
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-colors duration-75 flex items-center justify-center gap-1.5 cursor-pointer ${
                        returningMode === 'view'
                          ? 'bg-emerald-500/25 border-emerald-400 text-white shadow-[0_0_0_1px_rgba(52,211,153,0.25)]'
                          : 'bg-[#040B08] border-emerald-500/15 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${returningMode === 'view' ? 'text-emerald-300' : 'text-slate-500'}`}
                        aria-hidden="true"
                      />
                      <span>مشاهده‌ی کارنامه قبلی</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={returningMode === 'retake'}
                      data-tab-retake-exam="true"
                      onClick={() => {
                        soundEngine.playHoverTick();
                        setReturningMode('retake');
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-colors duration-75 flex items-center justify-center gap-1.5 cursor-pointer ${
                        returningMode === 'retake'
                          ? 'bg-emerald-500/25 border-emerald-400 text-white shadow-[0_0_0_1px_rgba(52,211,153,0.25)]'
                          : 'bg-[#040B08] border-emerald-500/15 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <RotateCcw
                        className={`w-3.5 h-3.5 ${returningMode === 'retake' ? 'text-emerald-300' : 'text-slate-500'}`}
                        aria-hidden="true"
                      />
                      <span>آزمون مجدد</span>
                    </button>
                  </div>

                  {returningMode === 'view' ? (
                    <p className="text-xs text-emerald-100 leading-6">
                      پرونده‌ی قبلی با نام <strong className="text-white">«{existingRecord.fullName}»</strong> پیدا شد؛ بدون نیاز به تغییر می‌توانید مستقیم کارنامه‌ی قبلی را ببینید یا در صورت نیاز فقط نام را ویرایش کنید.
                    </p>
                  ) : (
                    <div className="space-y-3 bg-[#040B08]/90 border border-emerald-400/25 rounded-xl p-3.5">
                      <div className="flex items-start gap-2 text-xs text-emerald-100 leading-6">
                        <AlertTriangle className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          در صورت شرکت مجدد، نتیجه‌ی جدید به‌طور کامل <strong>جایگزین کارنامه‌ی قبلی</strong> شما ثبت خواهد شد و نتیجه‌ی قبلی حفظ نمی‌شود.
                        </span>
                      </div>

                      <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                        <input
                          type="checkbox"
                          data-retake-confirm-checkbox="true"
                          checked={retakeConfirmed}
                          onChange={(e) => {
                            soundEngine.playHoverTick();
                            setRetakeConfirmed(e.target.checked);
                            if (e.target.checked) setErrors((prev) => ({ ...prev, retake: undefined }));
                          }}
                          className="sr-only peer"
                        />
                        <span className="w-5 h-5 mt-0.5 rounded-md border border-emerald-400/50 bg-[#040B08] peer-checked:bg-emerald-500 peer-checked:border-emerald-400 flex items-center justify-center transition-colors shrink-0">
                          {retakeConfirmed && <Check className="w-3.5 h-3.5 text-[#040B08] stroke-[3]" />}
                        </span>
                        <span className="text-xs font-bold text-white leading-5">
                          با مسئولیت خودم تأیید می‌کنم که می‌خواهم دوباره آزمون بدهم و نتیجه‌ی جدید جایگزین قبلی شود.
                        </span>
                      </label>

                      {errors.retake && (
                        <p role="alert" className="text-xs text-rose-300 font-medium">
                          {errors.retake}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 2. Full Name (Persian only; auto-filled & read-only for returning student with Edit Name button) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="player-fullname"
                    className="block text-xs sm:text-sm font-bold text-slate-200"
                  >
                    نام و نام خانوادگی
                  </label>

                  {isReturning ? (
                    <button
                      type="button"
                      data-edit-name-btn="true"
                      onClick={() => {
                        soundEngine.playHoverTick();
                        setEditingName((prev) => !prev);
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      className="text-xs font-extrabold text-emerald-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{editingName ? 'پایان ویرایش نام' : 'ویرایش نام'}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-400/85 font-medium">
                      الزاماً با حروف فارسی
                    </span>
                  )}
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
                    readOnly={isReturning && !editingName}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="مثلاً: سهیل نادری"
                    className={`w-full pr-10 pl-4 py-3.5 rounded-xl bg-[#040B08] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      isReturning && !editingName ? 'opacity-90 border-emerald-400/35 bg-[#06130D]' : ''
                    } ${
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

              {/* Strictly Optional Association Telegram Channel Invitation (for new participants) */}
              {!isReturning && (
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
              )}

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting || checkingId}
                  className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-black text-base transition-all active:scale-[0.985] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <span>
                    {submitting
                      ? 'در حال ثبت و بارگذاری...'
                      : checkingId
                        ? 'در حال بررسی شماره دانشجویی...'
                        : isReturning
                          ? returningMode === 'retake'
                            ? 'تأیید و شروع آزمون مجدد'
                            : editingName
                              ? 'ذخیره نام جدید و مشاهده‌ی کارنامه'
                              : 'مشاهده‌ی کارنامه‌ی ثبت‌شده'
                          : 'تأیید و ورود به آموزش و داستان بازی'}
                  </span>
                  {!submitting && !checkingId && <ArrowLeft className="w-5 h-5" aria-hidden="true" />}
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
