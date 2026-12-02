import { useEffect } from 'react';
import { X, BookOpen } from 'lucide-react';

interface ScienceModalProps {
  open: boolean;
  onClose: () => void;
}

export function ScienceModal({ open, onClose }: ScienceModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#030806]/90 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="science-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[86vh] overflow-y-auto bg-[#08150F] border border-emerald-500/30 rounded-2xl p-6 text-right shadow-2xl">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-emerald-500/15">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            <h2 id="science-modal-title" className="text-lg font-black text-white">
              مبنای علمی و رفرنس‌های آکادمیک
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره مبنای علمی"
            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-7 mb-5">
          <strong className="text-white">اسپرینت مالی (FinSprint)</strong> یک شبیه‌ساز رفتارشناسی سرمایه است
          که ۱۳ سناریوی آن بر پایه‌ی چارچوب‌های معتبر{' '}
          <strong className="text-emerald-300">اقتصاد رفتاری (Behavioral Finance)</strong> طراحی شده و هیچ
          گزینه‌ای در آن «درست» یا «غلط» نیست؛ بلکه سبک واقعی تصمیم‌گیری تو را آشکار می‌کند:
        </p>

        <div className="space-y-3.5 text-xs sm:text-sm">
          <div className="bg-[#050E0A] p-4 rounded-xl border border-emerald-500/15">
            <h3 className="font-bold text-emerald-300 mb-1">
              ۱. مقیاس ۱۳ آیتمی تحمل ریسک گرابل و لیتون (۱۹۹۹)
            </h3>
            <p className="text-slate-300 leading-6 mb-2">
              هر ۱۳ اسپرینت بازی دقیقاً معادل یکی از ۱۳ بُعد استاندارد این آزمون جهانی است و رفتار تو را در
              موقعیت‌های سرمایه‌گذاری، شغلی، تورم، اهرم مالی و اصلاح بازار اندازه‌گیری می‌کند.
            </p>
            <p className="text-[11px] font-mono-num text-slate-400 text-left" dir="ltr">
              Grable, J., &amp; Lytton, R. H. (1999). Financial risk tolerance revisited: the development of a risk assessment instrument. Financial Services Review, 8(3), 163-181.
            </p>
          </div>

          <div className="bg-[#050E0A] p-4 rounded-xl border border-emerald-500/15">
            <h3 className="font-bold text-teal-300 mb-1">
              ۲. چارچوب تیپ‌های سرمایه‌گذار مایکل پومپین (BITs)
            </h3>
            <p className="text-slate-300 leading-6 mb-2">
              الگوی برداری تصمیم‌های تو در پایان بازی در تیپ‌های علمی پومپین دسته‌بندی می‌شود:{' '}
              <strong className="text-white">Preserver</strong> (محافظه‌کار تحلیلی)،{' '}
              <strong className="text-white">Independent</strong> (مستقل تحلیلی) و{' '}
              <strong className="text-white">Accumulator</strong> (انباشت‌گر جسور).
            </p>
            <p className="text-[11px] font-mono-num text-slate-400 text-left" dir="ltr">
              Pompian, M. M. (2012). Behavioral Finance and Wealth Management (2nd ed.). John Wiley &amp; Sons.
            </p>
          </div>

          <div className="bg-[#050E0A] p-4 rounded-xl border border-emerald-500/15">
            <h3 className="font-bold text-slate-200 mb-1">
              ۳. نظریه چشم‌انداز و ضریب زیان‌گریزی (کانمن و تورسکی)
            </h3>
            <p className="text-slate-300 leading-6 mb-2">
              سنجش واکنش واقعی ذهن به افت ناگهانی پرتفوی؛ پژوهش‌های برنده‌ی نوبل نشان می‌دهد درد روانی ضرر
              حدود ۲ برابر لذت کسب همان میزان سود است.
            </p>
            <p className="text-[11px] font-mono-num text-slate-400 text-left" dir="ltr">
              Kahneman, D., &amp; Tversky, A. (1979). Prospect Theory: An Analysis of Decision under Risk. Econometrica, 47(2), 263-291.
            </p>
          </div>

          <div className="bg-[#050E0A] p-4 rounded-xl border border-emerald-500/15">
            <h3 className="font-bold text-violet-300 mb-1">
              ۴. تنزیل زمانی تیلر و پادشکنندگی نسیم طالب
            </h3>
            <p className="text-slate-300 leading-6 mb-2">
              ارزیابی صبر استراتژیک در برابر پاداش فوری (Thaler, 1981) و مهارت تبدیل شوک‌های بازار به فرصت رشد
              با استراتژی هالتر (Taleb, 2012).
            </p>
            <p className="text-[11px] font-mono-num text-slate-400 text-left" dir="ltr">
              Thaler, R. H. (1981). Economics Letters · Taleb, N. N. (2012). Antifragile. Random House.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03120B] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            متوجه شدم، بازگشت
          </button>
        </div>
      </div>
    </div>
  );
}
