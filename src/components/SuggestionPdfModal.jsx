import { Printer, ArrowLeft, Lock } from 'lucide-react';
import { BP_FORMS, POLICE_SECTIONS, POLICE_MCQS, DRAFTING_GUIDES } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];

export default function SuggestionPdfModal({ onClose, previewOnly = false, onUpgrade }) {
  const sections = previewOnly ? POLICE_SECTIONS.slice(0, 6) : POLICE_SECTIONS;
  const mcqs = previewOnly ? POLICE_MCQS.slice(0, 5) : POLICE_MCQS;
  const drafts = previewOnly ? DRAFTING_GUIDES.slice(0, 2) : DRAFTING_GUIDES;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-4 py-5">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" /> অ্যাপে ফিরে যান
          </button>
          {previewOnly ? (
            <button
              onClick={onUpgrade}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c88a14] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#d8981c]"
            >
              <Lock className="h-4 w-4" /> সম্পূর্ণ PDF আনলক (৳৯৯)
            </button>
          ) : (
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Printer className="h-4 w-4" /> A4 PDF ডাউনলোড / প্রিন্ট
            </button>
          )}
        </div>

        <article className="pdf-sheet space-y-6 rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
          <header className="border-b-2 border-[#0b1f3a] pb-4 text-center">
            {previewOnly && (
              <span className="mb-2 inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-800">
                ৭ দিনের ফ্রি ট্রায়াল প্রিভিউ
              </span>
            )}
            <h1 className="text-2xl font-bold text-[#0b1f3a]">
              পুলিশ প্রস্তুতি প্রো — সুপার কমন সাজেশন PDF
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Constable → ASI · ASI → SI · SI → Inspector | PRB ১৯৪৩, CrPC ১৮৯৮, Penal Code ১৮৬০ ও ২০১৯–২০২৫ প্যাটার্ন
            </p>
          </header>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">১. গুরুত্বপূর্ণ বিপি (BP) ফর্ম</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {BP_FORMS.map((f) => (
                <div key={f.form} className="rounded border border-slate-200 p-2">
                  <strong>{f.form}</strong>: {f.title} <span className="text-slate-500">({f.prb})</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ২. সবচেয়ে কমন ধারা ও প্রবিধান ({sections.length}/{POLICE_SECTIONS.length}টি)
            </h2>
            <div className="space-y-1.5 text-xs">
              {sections.map((s, i) => (
                <div key={i} className="border-b border-slate-100 pb-1">
                  <strong>{s.law} — {s.ref} ({s.title}):</strong> {s.note}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ৩. সুপার কমন MCQ ({mcqs.length}/{POLICE_MCQS.length}টি, উত্তর ও ব্যাখ্যাসহ)
            </h2>
            <div className="space-y-2 text-xs">
              {mcqs.map((q, i) => (
                <div key={q.id} className="rounded border border-slate-200 p-2.5">
                  <p className="font-bold">
                    {i + 1}. {q.question} <span className="text-slate-500">[{q.year} · {q.rank}]</span>
                  </p>
                  <p className="mt-1 font-semibold text-emerald-800">
                    উত্তর: {OPT[q.answer]}) {q.options[q.answer]}
                  </p>
                  <p className="mt-0.5 text-slate-600">{q.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ৪. ব্যবহারিক ড্রাফটিং শর্টকাট ({drafts.length}/{DRAFTING_GUIDES.length}টি নমুনা)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              {drafts.map((g) => (
                <div key={g.id} className="rounded border border-slate-200 p-2.5">
                  <p className="font-bold">{g.title} ({g.form})</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                    {g.points.map((pt, j) => <li key={j}>{pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {previewOnly && (
            <div className="no-print rounded-xl border border-amber-300 bg-amber-50 p-5 text-center">
              <p className="text-sm font-bold text-slate-900">
                বাকি {POLICE_SECTIONS.length - sections.length}+ ধারা, {POLICE_MCQS.length - mcqs.length}+ কমন MCQ, {DRAFTING_GUIDES.length - drafts.length}টি ড্রাফটিং ও A4 প্রিন্ট আনলক করুন
              </p>
              <button
                onClick={onUpgrade}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0e2444] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#16345f]"
              >
                <Lock className="h-4 w-4" /> ৳৯৯ দিয়ে সম্পূর্ণ PDF আনলক করুন
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
