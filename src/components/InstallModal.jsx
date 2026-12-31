import { X, Download, Smartphone, Laptop, Share, MoreVertical, CheckCircle2 } from 'lucide-react';

// When you upload your signed APK to GitHub Releases or hosting, paste the direct URL here:
const APK_DOWNLOAD_URL = '';

export default function InstallModal({ open, onClose, installPrompt, onInstall }) {
  if (!open) return null;

  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isAndroid = /android/i.test(navigator.userAgent);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl dark:border-slate-700 dark:bg-[#11192b]"
        onClick={(e) => e.stopPropagation()}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}logo-192.png?v=13`}
              alt="Logo"
              className="h-11 w-11 rounded-xl shadow-sm ring-1 ring-amber-500/25"
            />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                পুলিশ প্রস্তুতি প্রো — অ্যাপ ডাউনলোড
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Android · iPhone · Tablet · Desktop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {/* 1-Tap Instant Install (when supported by browser) */}
          {installPrompt && (
            <button
              type="button"
              onClick={onInstall}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e2444] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#16345f] dark:bg-amber-400 dark:text-slate-950"
            >
              <Download className="h-4 w-4" /> এখনই অ্যাপ ইনস্টল করুন (ফ্রি ও অফলাইন)
            </button>
          )}

          {/* Android APK Card */}
          <div className={`rounded-xl border p-4 ${isAndroid ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20' : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">Android (APK / অ্যাপ)</span>
              </div>
              {APK_DOWNLOAD_URL ? (
                <a
                  href={APK_DOWNLOAD_URL}
                  download
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> APK ডাউনলোড
                </a>
              ) : (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  APK শীঘ্রই আসছে
                </span>
              )}
            </div>
            <ol className="mt-2.5 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-1.5">
                <MoreVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>Chrome ব্রাউজারের উপরে ডানপাশে <strong>⋮</strong> মেনুতে ট্যাপ করুন।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span><strong>“Install app”</strong> বা <strong>“Add to Home screen”</strong> সিলেক্ট করুন — সাথে সাথেই ফোনে অ্যাপ ইনস্টল হবে (অফলাইনেও চলবে)।</span>
              </li>
            </ol>
          </div>

          {/* iPhone / iPad Card */}
          <div className={`rounded-xl border p-4 ${isIos ? 'border-blue-300 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20' : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50'}`}>
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-900 dark:text-white">iPhone / iPad (iOS Safari)</span>
            </div>
            <ol className="mt-2.5 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-1.5">
                <Share className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>Safari ব্রাউজারের নিচে <strong>Share (↑)</strong> বাটনে ট্যাপ করুন।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>নিচে স্ক্রল করে <strong>“Add to Home Screen” → Add</strong> দিন।</span>
              </li>
            </ol>
          </div>

          {/* Desktop Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-slate-700 dark:text-slate-300" />
              <span className="text-sm font-bold text-slate-900 dark:text-white">কম্পিউটার / ল্যাপটপ (Windows / Mac)</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Chrome বা Edge ব্রাউজারের অ্যাড্রেস বারের ডানপাশে <strong>ইনস্টল আইকন</strong>-এ ক্লিক করলে সরাসরি ডেস্কটপ অ্যাপ হিসেবে সেভ হয়ে যাবে।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
