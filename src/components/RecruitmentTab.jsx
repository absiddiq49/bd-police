import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Ruler,
  ExternalLink,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { RECRUITMENT_TRACKS, RECRUITMENT_MCQS } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];

const EDU_LEVEL = {
  ssc: 1,
  hsc: 2,
  grad: 3,
  masters: 4,
};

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
  // Manual Input State
  const [dob, setDob] = useState('2006-05-10');
  const [refDate, setRefDate] = useState('2026-12-31');
  const [gender, setGender] = useState('male');
  const [feet, setFeet] = useState('5');
  const [inches, setInches] = useState('6');
  const [chest, setChest] = useState('32');
  const [education, setEducation] = useState('grad');
  const [marital, setMarital] = useState('unmarried');
  const [checkedOnce, setCheckedOnce] = useState(true);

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
      if (!heightOk) reasons.push(`উচ্চতা কমপক্ষে ${Math.floor(reqH / 12)}'${reqH % 12}" প্রয়োজন`);

      const eduOk = eduVal >= rule.minEdu;
      if (!eduOk) reasons.push('প্রয়োজনীয় শিক্ষাগত যোগ্যতা পূরণ হয়নি');

      const chestOk = gender === 'female' || chestVal <= 0 || chestVal >= rule.maleChest;
      if (!chestOk) reasons.push(`বুক স্বাভাবিক ${rule.maleChest}"+ প্রয়োজন`);

      const maritalOk = !rule.mustUnmarried || marital === 'unmarried';
      if (!maritalOk) reasons.push('এই পদের জন্য অবিবাহিত হতে হবে');

      return {
        track: t,
        eligible: ageOk && heightOk && eduOk && chestOk && maritalOk,
        reasons,
      };
    });
  }, [exactAge, gender, totalIn, eduVal, chestVal, marital]);

  const eligibleCount = evaluations.filter((e) => e.eligible).length;

  const resetInputs = () => {
    setDob('');
    setFeet('');
    setInches('');
    setChest('');
    setEducation('ssc');
    setMarital('unmarried');
    setCheckedOnce(false);
  };

  return (
    <div className="space-y-6">
      {/* Manual Eligibility Checker */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-[#0b1f3a] via-[#12335c] to-[#1e40af] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                <Ruler className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold sm:text-lg">ম্যানুয়াল নিয়োগ যোগ্যতা যাচাইকারী</h2>
                <p className="text-[11px] text-blue-100">
                  নিজের তথ্য লিখুন — এক ক্লিকে TRC, SI, সার্জেন্ট ও ASP সবগুলো যাচাই হবে
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetInputs}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> রিসেট
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">জন্মতারিখ</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => {
                  setDob(e.target.value);
                  setCheckedOnce(true);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">সার্কুলারের শেষ তারিখ</label>
              <input
                type="date"
                value={refDate}
                onChange={(e) => {
                  setRefDate(e.target.value);
                  setCheckedOnce(true);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">লিঙ্গ</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="male">পুরুষ</option>
                <option value="female">নারী</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">শিক্ষাগত যোগ্যতা</label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="ssc">এসএসসি (SSC)</option>
                <option value="hsc">এইচএসসি (HSC)</option>
                <option value="grad">স্নাতক (Honors/Pass)</option>
                <option value="masters">স্নাতকোত্তর (Masters)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">উচ্চতা (ফুট)</label>
              <input
                type="number"
                inputMode="numeric"
                min={4}
                max={7}
                value={feet}
                onChange={(e) => {
                  setFeet(e.target.value);
                  setCheckedOnce(true);
                }}
                placeholder="যেমন: 5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">উচ্চতা (ইঞ্চি)</label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={11}
                value={inches}
                onChange={(e) => {
                  setInches(e.target.value);
                  setCheckedOnce(true);
                }}
                placeholder="যেমন: 6"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                বুক স্বাভাবিক (ইঞ্চি) {gender === 'female' && <span className="text-slate-400">(ঐচ্ছিক)</span>}
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={20}
                max={60}
                value={chest}
                onChange={(e) => {
                  setChest(e.target.value);
                  setCheckedOnce(true);
                }}
                placeholder="যেমন: 32"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">বৈবাহিক অবস্থা</label>
              <select
                value={marital}
                onChange={(e) => setMarital(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="unmarried">অবিবাহিত</option>
                <option value="married">বিবাহিত</option>
              </select>
            </div>
          </div>

          {/* Exact Age Summary Strip */}
          {checkedOnce && exactAge && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-100/90 px-4 py-3 text-xs sm:text-sm dark:bg-slate-800/80">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                সঠিক বয়স:{' '}
                <strong className="text-blue-700 dark:text-amber-400">
                  {exactAge.years} বছর {exactAge.months} মাস {exactAge.days} দিন
                </strong>
              </span>
              <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-800 shadow-xs dark:bg-slate-900 dark:text-white">
                আপনি <span className="text-emerald-600">{eligibleCount}টি</span> পদের জন্য যোগ্য
              </span>
            </div>
          )}

          {/* Simultaneous Verdict Grid for All 4 Tracks */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {evaluations.map(({ track, eligible, reasons }) => (
              <div
                key={track.id}
                className={`rounded-2xl border p-3.5 transition ${
                  eligible
                    ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold leading-snug text-slate-900 dark:text-white">{track.title}</p>
                  {eligible ? (
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-500" />
                  )}
                </div>
                {eligible ? (
                  <p className="mt-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    ✓ প্রাথমিক যোগ্যতা পূরণ হয়েছে
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-0.5 text-[11px] text-rose-700 dark:text-rose-300">
                    {reasons.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            * কোটা ও সর্বশেষ PHQ/BPSC সার্কুলার অনুযায়ী শর্তাবলি পরিবর্তিত হতে পারে।
          </p>
        </div>
      </section>

      {/* 4 Recruitment Track Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {RECRUITMENT_TRACKS.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                {t.badge}
              </span>
              <h3 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">{t.title}</h3>
              <div className="mt-2.5 space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <p><strong>শিক্ষাগত যোগ্যতা:</strong> {t.education}</p>
                <p><strong>বয়সসীমা:</strong> {t.age}</p>
                <p><strong>উচ্চতা:</strong> {t.heightLabel}</p>
                <p><strong>বুক:</strong> {t.chest}</p>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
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
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0b1f3a] py-2.5 text-xs font-bold text-amber-300 transition hover:brightness-110"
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
            <div key={q.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
                      className={`rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                        show && ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : bad
                          ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
                <p className="mt-2 rounded-xl bg-blue-50 p-2.5 text-xs leading-relaxed text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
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
