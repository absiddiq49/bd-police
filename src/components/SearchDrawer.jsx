import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Scale, BookOpen, FileText, ClipboardList } from 'lucide-react';
import { POLICE_SECTIONS, BP_FORMS, POLICE_MCQS, RECRUITMENT_MCQS, DRAFTING_GUIDES } from '../data/policeData';

const QUICK = ['৫৪', '১৫৪', '৩০২', 'GD', 'FIR', 'রিমান্ড', 'বিপি ২৭', '৯৯৯'];

export default function SearchDrawer({ open, onClose, onJump }) {
  const [q, setQ] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => ref.current?.focus(), 60);
    } else {
      setQ('');
    }
  }, [open]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const list = [];

    POLICE_SECTIONS.forEach((s) => {
      if (`${s.law} ${s.ref} ${s.title} ${s.note}`.toLowerCase().includes(term)) {
        list.push({ type: 'ধারা', title: `${s.ref} — ${s.title}`, sub: s.law, target: 'law', icon: Scale });
      }
    });
    BP_FORMS.forEach((f) => {
      if (`${f.form} ${f.title} ${f.prb}`.toLowerCase().includes(term)) {
        list.push({ type: 'বিপি ফর্ম', title: `${f.form} — ${f.title}`, sub: f.prb, target: 'law', icon: ClipboardList });
      }
    });
    POLICE_MCQS.forEach((m) => {
      if (`${m.question} ${m.law} ${m.explanation}`.toLowerCase().includes(term)) {
        list.push({ type: 'পদোন্নতি MCQ', title: m.question, sub: `${m.law} · ${m.year}`, target: 'exam', icon: BookOpen });
      }
    });
    RECRUITMENT_MCQS.forEach((m) => {
      if (`${m.question} ${m.tag} ${m.explanation}`.toLowerCase().includes(term)) {
        list.push({ type: 'নিয়োগ MCQ', title: m.question, sub: m.tag, target: 'recruit', icon: BookOpen });
      }
    });
    DRAFTING_GUIDES.forEach((d) => {
      if (`${d.title} ${d.form} ${d.points.join(' ')}`.toLowerCase().includes(term)) {
        list.push({ type: 'ড্রাফটিং', title: d.title, sub: d.form, target: 'draft', icon: FileText });
      }
    });

    return list.slice(0, 12);
  }, [q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-3 pt-12 backdrop-blur-sm sm:pt-16"
      onClick={onClose}
    >
      <div
        className="max-h-[82dvh] w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#11192b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4.5 w-4.5 shrink-0 text-slate-400" />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ধারা, বিপি ফর্ম, MCQ বা ড্রাফটিং খুঁজুন..."
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65dvh] overflow-y-auto p-4" style={{ WebkitOverflowScrolling: 'touch' }}>
          {!q.trim() && (
            <div>
              <p className="mb-2.5 text-[11px] font-semibold text-slate-500">দ্রুত অনুসন্ধান</p>
              <div className="flex flex-wrap gap-2">
                {QUICK.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setQ(t)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0e2444] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {q.trim() && results.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              “{q}” এর জন্য কোনো ফলাফল পাওয়া যায়নি।
            </p>
          )}

          {results.length > 0 && (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((r, i) => {
                const Icon = r.icon;
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => {
                      onJump(r.target);
                      onClose();
                    }}
                    className="flex w-full items-start gap-3 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#0e2444] dark:text-amber-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{r.title}</p>
                      <p className="text-[11px] text-slate-500">
                        <span className="font-semibold text-[#b47b0e] dark:text-amber-400">{r.type}</span> · {r.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
