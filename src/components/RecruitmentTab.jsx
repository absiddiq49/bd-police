import { useState } from 'react';
import { CheckCircle2, Ruler, ExternalLink, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { RECRUITMENT_TRACKS, RECRUITMENT_MCQS } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];

export default function RecruitmentTab() {
  const [trackId, setTrackId] = useState('trc');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState(20);
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(6);
  const [picked, setPicked] = useState({});
  const [revealed, setRevealed] = useState({});

  const activeTrack = RECRUITMENT_TRACKS.find((t) => t.id === trackId) || RECRUITMENT_TRACKS[0];
  const totalIn = Number(feet) * 12 + Number(inches);
  const reqHeight = gender === 'male' ? activeTrack.minHeightMaleIn : activeTrack.minHeightFemaleIn;
  const ageRanges = { trc: [18, 20], 'cadet-si': [19, 27], sergeant: [19, 27], asp: [21, 32] };
  const [minAge, maxAge] = ageRanges[trackId] || [18, 32];
  const ageOk = Number(age) >= minAge && Number(age) <= maxAge;
  const heightOk = totalIn >= reqHeight;
  const eligible = ageOk && heightOk;

  return (
    <div className="space-y-5">
      {/* Interactive Eligibility Checker */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/90 to-white p-5 shadow-sm dark:border-blue-900/50 dark:from-slate-900 dark:to-blue-950/25">
        <div className="flex items-center gap-2 text-blue-800 dark:text-amber-400">
          <Ruler className="h-5 w-5" />
          <h2 className="text-base font-bold sm:text-lg">নিয়োগ যোগ্যতা যাচাইকারী (উচ্চতা ও বয়স)</h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="trc">TRC কনস্টেবল</option>
            <option value="cadet-si">ক্যাডেট SI</option>
            <option value="sergeant">পুলিশ সার্জেন্ট</option>
            <option value="asp">ASP (বিসিএস)</option>
          </select>

          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="male">পুরুষ</option>
            <option value="female">নারী</option>
          </select>

          <input
            type="number"
            min={16}
            max={40}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="বয়স (বছর)"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <input
            type="number"
            min={4}
            max={7}
            value={feet}
            onChange={(e) => setFeet(e.target.value)}
            placeholder="ফুট"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <input
            type="number"
            min={0}
            max={11}
            value={inches}
            onChange={(e) => setInches(e.target.value)}
            placeholder="ইঞ্চি"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
            eligible
              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
          }`}
        >
          {eligible ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>
            {eligible
              ? `✓ আপনি ${activeTrack.title}-এর প্রাথমিক বয়স (${minAge}–${maxAge}) ও উচ্চতার (${Math.floor(reqHeight / 12)}'${reqHeight % 12}") মানদণ্ডে যোগ্য!`
              : `✕ ${!ageOk ? `বয়স ${minAge}–${maxAge} বছরের মধ্যে হতে হবে। ` : ''}${!heightOk ? `ন্যূনতম উচ্চতা ${Math.floor(reqHeight / 12)}'${reqHeight % 12}" প্রয়োজন।` : ''}`}
          </span>
        </div>
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          * কোটা ও সর্বশেষ সার্কুলার অনুযায়ী শর্তাবলি সামান্য ভিন্ন হতে পারে।
        </p>
      </div>

      {/* 4 Recruitment Track Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {RECRUITMENT_TRACKS.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                {t.badge}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{t.title}</h3>
              <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <p><strong>শিক্ষাগত যোগ্যতা:</strong> {t.education}</p>
                <p><strong>বয়সসীমা:</strong> {t.age}</p>
                <p><strong>উচ্চতা:</strong> {t.heightLabel}</p>
                <p><strong>বুক:</strong> {t.chest}</p>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {t.stages.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={t.portal}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0b1f3a] py-2 text-xs font-bold text-amber-300 hover:brightness-110"
            >
              অফিসিয়াল আবেদন পোর্টাল <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ))}
      </div>

      {/* Recruitment Practice MCQs */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          নিয়োগ পরীক্ষা (TRC ও SI) কমন MCQ অনুশীলন
        </h2>
        {RECRUITMENT_MCQS.map((q, idx) => {
          const open = !!revealed[q.id];
          const chosen = picked[q.id];
          return (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                {q.tag}
              </span>
              <h3 className="mt-1.5 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                {idx + 1}. {q.question}
              </h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const show = open || chosen !== undefined;
                  const ok = oi === q.answer;
                  const bad = chosen === oi && !ok;
                  return (
                    <button
                      key={oi}
                      onClick={() => {
                        setPicked((p) => ({ ...p, [q.id]: oi }));
                        setRevealed((r) => ({ ...r, [q.id]: true }));
                      }}
                      className={`rounded-xl border px-3 py-2 text-left text-sm font-medium ${
                        show && ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : bad
                          ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                          : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <strong className="mr-1">{OPT[oi]})</strong> {opt}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-amber-400"
              >
                {open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {open ? 'ব্যাখ্যা লুকান' : 'উত্তর ও ব্যাখ্যা'}
              </button>
              {open && (
                <p className="mt-2 rounded-xl bg-blue-50 p-2.5 text-xs text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
