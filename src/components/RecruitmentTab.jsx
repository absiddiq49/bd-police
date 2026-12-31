import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, ExternalLink, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { RECRUITMENT_TRACKS, RECRUITMENT_MCQS } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];
const EDU_LEVEL = { ssc: 1, hsc: 2, grad: 3, masters: 4 };

const TRACK_RULES = {
  trc: { minAge: 18, maxAge: 20, minEdu: 1, maleH: 66, femaleH: 62, maleChest: 31, mustUnmarried: false },
  'cadet-si': { minAge: 19, maxAge: 27, minEdu: 3, maleH: 66, femaleH: 64, maleChest: 32, mustUnmarried: true },
  sergeant: { minAge: 19, maxAge: 27, minEdu: 3, maleH: 68, femaleH: 64, maleChest: 32, mustUnmarried: true },
  asp: { minAge: 21, maxAge: 32, minEdu: 3, maleH: 64, femaleH: 60, maleChest: 31, mustUnmarried: false },
};

function calcExactAge(dobStr, refStr) {
  if (!dobStr || !refStr) return null;
  const dob = new Date(dobStr);
  const ref = new Date(refStr);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(ref.getTime()) || ref < dob) return null;
  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export default function RecruitmentTab() {
  const [dob, setDob] = useState('2006-05-10');
  const [refDate, setRefDate] = useState('2026-12-31');
  const [gender, setGender] = useState('male');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('6');
  const [chest, setChest] = useState('32');
  const [education, setEducation] = useState('grad');
  const [marital, setMarital] = useState('unmarried');
  const [picked, setPicked] = useState({});
  const [revealed, setRevealed] = useState({});

  const exactAge = useMemo(() => calcExactAge(dob, refDate), [dob, refDate]);
  const totalIn = (parseFloat(feet) || 0) * 12 + (parseFloat(inches) || 0);
  const chestVal = parseFloat(chest) || 0;
  const eduVal = EDU_LEVEL[education] || 1;

  const evaluations = useMemo(() => {
    return RECRUITMENT_TRACKS.map((t) => {
      const rule = TRACK_RULES[t.id];
      const reasons = [];
      let ageOk = false;
      if (exactAge) {
        ageOk =
          (exactAge.years > rule.minAge || (exactAge.years === rule.minAge && (exactAge.months > 0 || exactAge.days >= 0))) &&
          (exactAge.years < rule.maxAge || (exactAge.years === rule.maxAge && exactAge.months === 0 && exactAge.days === 0));
        if (!ageOk) reasons.push(`বয়স ${rule.minAge}–${rule.maxAge} বছর হতে হবে`);
      } else {
        reasons.push('সঠিক জন্মতারিখ দিন');
      }
      const reqH = gender === 'male' ? rule.maleH : rule.femaleH;
      const heightOk = totalIn >= reqH;
      if (!heightOk) reasons.push(`উচ্চতা ন্যূনতম ${Math.floor(reqH / 12)}'${reqH % 12}"`);
      const eduOk = eduVal >= rule.minEdu;
      if (!eduOk) reasons.push('শিক্ষাগত যোগ্যতা পূরণ হয়নি');
      const chestOk = gender === 'female' || chestVal <= 0 || chestVal >= rule.maleChest;
      if (!chestOk) reasons.push(`বুক স্বাভাবিক ${rule.maleChest}"+`);
      const maritalOk = !rule.mustUnmarried || marital === 'unmarried';
      if (!maritalOk) reasons.push('অবিবাহিত হতে হবে');

      return { track: t, eligible: ageOk && heightOk && eduOk && chestOk && maritalOk, reasons };
    });
  }, [exactAge, gender, totalIn, eduVal, chestVal, marital]);

  const eligibleCount = evaluations.filter((e) => e.eligible).length;

  return (
    <div className="space-y-8">
      {/* Editorial Manual Eligibility Checker */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#11192b]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              নিয়োগ যোগ্যতা যাচাইকারী
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              নিজের তথ্য লিখলে TRC, SI, সার্জেন্ট ও ASP চারটি পদই একসাথে যাচাই হবে
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDob('');
              setFeet('');
              setInches('');
              setChest('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> ক্লিয়ার
          </button>
        </div>

        <div className="p-5">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">জন্মতারিখ</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">সার্কুলারের শেষ তারিখ</label>
              <input
                type="date"
                value={refDate}
                onChange={(e) => setRefDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">লিঙ্গ</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="male">পুরুষ</option>
                <option value="female">নারী</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">শিক্ষাগত যোগ্যতা</label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="ssc">এসএসসি (SSC)</option>
                <option value="hsc">এইচএসসি (HSC)</option>
                <option value="grad">স্নাতক (Honors/Pass)</option>
                <option value="masters">স্নাতকোত্তর (Masters)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">উচ্চতা (ফুট)</label>
              <input
                type="number"
                inputMode="numeric"
                min={4}
                max={7}
                value={feet}
                onChange={(e) => setFeet(e.target.value)}
                placeholder="5"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">উচ্চতা (ইঞ্চি)</label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={11}
                value={inches}
                onChange={(e) => setInches(e.target.value)}
                placeholder="6"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                বুক স্বাভাবিক (ইঞ্চি)
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={20}
                max={60}
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                placeholder="32"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">বৈবাহিক অবস্থা</label>
              <select
                value={marital}
                onChange={(e) => setMarital(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="unmarried">অবিবাহিত</option>
                <option value="married">বিবাহিত</option>
              </select>
            </div>
          </div>

          {exactAge && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs sm:text-sm dark:border-slate-800">
              <p className="text-slate-600 dark:text-slate-300">
                সঠিক বয়স:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {exactAge.years} বছর {exactAge.months} মাস {exactAge.days} দিন
                </strong>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                যোগ্য পদ: <span className="text-emerald-600 dark:text-emerald-400">{eligibleCount} / ৪</span>
              </p>
            </div>
          )}

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {evaluations.map(({ track, eligible, reasons }) => (
              <div
                key={track.id}
                className={`rounded-xl border p-3.5 ${
                  eligible
                    ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/70 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold leading-snug text-slate-900 dark:text-white">{track.title}</p>
                  {eligible ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                  )}
                </div>
                {eligible ? (
                  <p className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    প্রাথমিকভাবে যোগ্য
                  </p>
                ) : (
                  <ul className="mt-1 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {reasons.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Editorial Track List */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
          নিয়োগ পদসমূহ ও পরীক্ষার ধাপ
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {RECRUITMENT_TRACKS.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11192b]"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#b47b0e] dark:text-amber-400">{t.badge}</p>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{t.title}</h3>
                <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <div><dt className="inline font-semibold text-slate-900 dark:text-white">শিক্ষা: </dt><dd className="inline">{t.education}</dd></div>
                  <div><dt className="inline font-semibold text-slate-900 dark:text-white">বয়স: </dt><dd className="inline">{t.age}</dd></div>
                  <div><dt className="inline font-semibold text-slate-900 dark:text-white">উচ্চতা: </dt><dd className="inline">{t.heightLabel}</dd></div>
                  <div><dt className="inline font-semibold text-slate-900 dark:text-white">বুক: </dt><dd className="inline">{t.chest}</dd></div>
                </dl>
                <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {t.stages.map((st, idx) => (
                    <li key={idx}>— {st}</li>
                  ))}
                </ul>
              </div>
              <a
                href={t.portal}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#0e2444] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                আবেদন পোর্টাল <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Recruitment Practice MCQs */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
          নিয়োগ পরীক্ষা (TRC ও SI) অনুশীলন প্রশ্ন
        </h2>
        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#11192b]">
          {RECRUITMENT_MCQS.map((q, idx) => {
            const open = !!revealed[q.id];
            const chosen = picked[q.id];
            return (
              <div key={q.id} className="p-4 sm:p-5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{q.tag}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {idx + 1}. {q.question}
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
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
                        className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                          show && ok
                            ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                            : bad
                            ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                            : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        <strong className="mr-1.5">{OPT[oi]})</strong> {opt}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0e2444] hover:underline dark:text-amber-400"
                >
                  {open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {open ? 'ব্যাখ্যা লুকান' : 'উত্তর ও ব্যাখ্যা'}
                </button>
                {open && (
                  <p className="mt-2 rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
