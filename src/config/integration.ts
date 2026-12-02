/**
 * ============================================================================
 * تنظیمات اتصال به گوگل شیت و کانال تلگرام انجمن
 * ============================================================================
 * جای خالی (Placeholder) برای کد گوگل شیت و آدرس وب‌اپ Apps Script:
 * کافی است کد گوگل شیت و لینک وب‌اپ یا لینک کانال تلگرام را ارسال کنید
 * تا اینجا قرار گیرد و اطلاعات ثبت‌نام و کارنامه به صورت خودکار ذخیره شود.
 */
export const GOOGLE_SHEET_CONFIG = {
  /** کد سند گوگل شیت (اختیاری در حالت استفاده از وب‌اپ مستقیم) */
  SHEET_ID: (import.meta.env?.VITE_GOOGLE_SHEET_ID as string | undefined) || '',

  /** آدرس Web App اسکریپت گوگل شیت (Google Apps Script doPost / doGet URL) */
  APPS_SCRIPT_WEBHOOK_URL:
    (import.meta.env?.VITE_GOOGLE_SHEET_WEBHOOK_URL as string | undefined) ||
    'https://script.google.com/macros/s/AKfycbyuALupojhZvMfKD3Kp_s0nWUcs8eUA0OcNO3TvByH8Jfo2rgSWEDoYyN7RyK_QeKU1rA/exec',
};

export const ASSOCIATION_CONFIG = {
  /** نام رسمی انجمن */
  NAME: 'انجمن علمی بازارهای مالی و سرمایه‌گذاری',

  /** لینک کانال تلگرام انجمن */
  TELEGRAM_CHANNEL_URL:
    (import.meta.env?.VITE_TELEGRAM_CHANNEL_URL as string | undefined) ||
    'https://t.me/FMAISAIUST',

  /** شناسه نمایشی کانال تلگرام */
  TELEGRAM_HANDLE: '@FMAISAIUST',
};
