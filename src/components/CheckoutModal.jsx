import { useState } from 'react';
import { X, Check, Copy, CheckCircle2, AlertCircle } from 'lucide-react';
import { MFS_PROVIDERS } from '../data/policeData';
import MfsLogo from './MfsLogo';

function isValidBdPhone(phone) {
  return /^01[3-9]\d{8,9}$/.test(phone.replace(/[^0-9]/g, ''));
}

export default function CheckoutModal({ plan, onClose, onUnlocked }) {
  const [providerId, setProviderId] = useState('bkash');
  const [copied, setCopied] = useState(false);
  const [sender, setSender] = useState('');
  const [trxId, setTrxId] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!plan) return null;
  const active = MFS_PROVIDERS.find((m) => m.id === providerId) || MFS_PROVIDERS[0];

  const copyNum = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(active.rawNumber);
      } else {
        throw new Error('fallback');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = active.rawNumber;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidBdPhone(sender)) {
      setError('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (trxId.trim().length < 6) {
      setError('সঠিক Transaction ID (TrxID) লিখুন (কমপক্ষে ৬ অক্ষর)');
      return;
    }

    const order = {
      id: `pol-${Date.now()}`,
      planId: plan.id,
      pkgName: plan.name,
      amount: plan.price,
      method: active.name,
      providerId: active.id,
      paidTo: active.number,
      sender: sender.trim(),
      trxId: trxId.trim().toUpperCase(),
      time: new Date().toLocaleString('bn-BD'),
      status: 'Pending',
    };

    try {
      const prev = JSON.parse(localStorage.getItem('bd_police_orders') || '[]');
      localStorage.setItem('bd_police_orders', JSON.stringify([order, ...prev].slice(0, 30)));
    } catch {
      // ignore
    }

    setError('');
    setDone(true);
    onUnlocked(plan.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-bold text-blue-700 dark:text-amber-400">মোবাইল ব্যাংকিং · Send Money</p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{plan.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">পেমেন্ট তথ্য জমা হয়েছে ও আনলক সম্পন্ন!</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                আপনার TrxID ভেরিফিকেশনের জন্য সংরক্ষিত হয়েছে। এখনই পূর্ণাঙ্গ সুবিধা ব্যবহার করুন।
              </p>
              <button onClick={onClose} className="w-full rounded-xl bg-blue-700 py-2.5 text-sm font-bold text-white">
                শুরু করুন
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">মোট প্রদেয়</span>
                <span className="font-mono text-2xl font-bold text-blue-700 dark:text-amber-400">৳{plan.price}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MFS_PROVIDERS.map((m) => {
                  const selected = m.id === providerId;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => {
                        setProviderId(m.id);
                        setCopied(false);
                      }}
                      className={`relative flex flex-col items-center rounded-xl border-2 p-2 transition ${
                        selected ? `${m.accentBorder} ${m.softBg}` : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
                      }`}
                    >
                      {selected && (
                        <span className={`absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full ${m.accentBg} text-white`}>
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                      <div className="flex h-8 w-full items-center justify-center rounded bg-white px-1 py-0.5">
                        <MfsLogo id={m.id} className="max-h-6 w-full" />
                      </div>
                      <span className="mt-1 text-[10px] font-bold text-slate-800 dark:text-slate-200">{m.bnName}</span>
                    </button>
                  );
                })}
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 p-3.5 ${active.softBg} ${active.accentBorder}/40`}>
                <div>
                  <p className={`text-xs font-bold ${active.accentText}`}>
                    {active.name} · Personal Send Money ({active.ussd})
                  </p>
                  <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">{active.number}</p>
                </div>
                <button
                  type="button"
                  onClick={copyNum}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white ${active.accentBg}`}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'কপি হয়েছে' : 'কপি'}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="tel"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="আপনার নম্বর (01XXXXXXXXX)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="TrxID (যেমন: 9X7A2B)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-bold uppercase text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              {error && (
                <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                </p>
              )}

              <button
                type="submit"
                className={`w-full rounded-xl py-3 text-sm font-bold text-white shadow-md hover:brightness-110 ${active.accentBg}`}
              >
                ৳{plan.price} {active.bnName} Send Money নিশ্চিত করুন
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
