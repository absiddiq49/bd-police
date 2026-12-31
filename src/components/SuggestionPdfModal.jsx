import { Printer, ArrowLeft } from 'lucide-react';
import { BP_FORMS, POLICE_SECTIONS, POLICE_MCQS, DRAFTING_GUIDES } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];

export default function SuggestionPdfModal({ onClose }) {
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
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" /> A4 PDF ডাউনলোড / প্রিন্ট
          </button>
        </div>

        <article className="pdf-sheet space-y-6 rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
          <header className="border-b-2 border-[#0b1f3a] pb-4 text-center">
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
              ২. সবচেয়ে কমন ধারা ও প্রবিধান ({POLICE_SECTIONS.length}টি)
            </h2>
            <div className="space-y-1.5 text-xs">
              {POLICE_SECTIONS.map((s, i) => (
                <div key={i} className="border-b border-slate-100 pb-1">
                  <strong>{s.law} — {s.ref} ({s.title}):</strong> {s.note}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 border-b border-slate-300 pb-1 text-base font-bold">
              ৩. ২৪টি সুপার কমন MCQ (উত্তর ও ব্যাখ্যাসহ)
            </h2>
            <div className="space-y-2 text-xs">
              {POLICE_MCQS.map((q, i) => (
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
              ৪. ব্যবহারিক ড্রাফটিং শর্টকাট (৬টি নমুনা)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              {DRAFTING_GUIDES.map((g) => (
                <div key={g.id} className="rounded border border-slate-200 p-2.5">
                  <p className="font-bold">{g.title} ({g.form})</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                    {g.points.map((pt, j) => <li key={j}>{pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
