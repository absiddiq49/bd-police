import { useRef, useState } from 'react';
import { CheckCircle2, XCircle, ExternalLink, Eye, EyeOff, RotateCcw, AlertCircle } from 'lucide-react';
import { RECRUITMENT_TRACKS, RECRUITMENT_MCQS } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];
const EDU_LEVEL = { ssc: 1, hsc: 2, grad: 3, masters: 4 };

const TRACK_RULES = {
  trc: { minAge: 18, maxAge: 20, minEdu: 1, maleH: 66, femaleH: 62, maleChest: 31, mustUnmarried: false },
  'cadet-si': { minAge: 19, maxAge: 27, minEdu: 3, maleH: 66, femaleH: 64, maleChest: 32, mustUnmarried: true },
  sergeant: { minAge: 19, maxAge: 27, minEdu: 3, maleH: 68, femaleH: 64, maleChest: 32, mustUnmarried: true },
  asp: { minAge: 21, maxAge: 32, minEdu: 3, maleH: 64, femaleH: 60, maleChest: 31, mustUnmarried: false },
};

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function normalizeDigits(val) {
  return String(val || '').replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

function parseFlexNumber(val) {
  const normalized = normalizeDigits(val).replace(/[^\d.]/g, '');
  return normalized === '' ? NaN : parseFloat(normalized);
}

function parseLocalDate(str) {
  if (!str) return null;
  const normalized = normalizeDigits(str).trim();
  const m = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(normalized);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function calcExactAge(dobStr, refStr) {
  if (!dobStr) return null;
  const dob = parseLocalDate(dobStr);
  const now = new Date();
  const ref = refStr ? parseLocalDate(refStr) : new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dob || !ref || ref < dob) return null;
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
  return { years, months, days, usedToday: !refStr };
}

export default function RecruitmentTab() {
  // Start completely empty — no dummy data
  const [dob, setDob] = useState('');
  const [refDate, setRefDate] = useState('');
  const [gender, setGender] = useState('');
  const [education, setEducation] = useState('');
  const [feet, setFeet] = useState('');
  const [inches, setInches] = useState('');
  const [chest, setChest] = useState('');
  const [marital, setMarital] = useState('');

  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const [picked, setPicked] = useState({});
  const [revealed, setRevealed] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!dob || !gender || !education || !feet.trim()) {
      setFormError('দয়া করে জন্মতারিখ, লিঙ্গ, শিক্ষাগত যোগ্যতা ও উচ্চতা (ফুট) পূরণ করুন।');
      setResult(null);
      return;
    }

    const age = calcExactAge(dob, refDate);
    if (!age) {
      setFormError('সঠিক জন্মতারিখ ও সার্কুলারের তারিখ দিন (সার্কুলারের তারিখ জন্মতারিখের পরে হতে হবে)।');
      setResult(null);
      return;
    }

    const fVal = parseFlexNumber(feet);
    const iParsed = inches.trim() === '' ? 0 : parseFlexNumber(inches);
    if (Number.isNaN(fVal) || fVal < 3 || fVal > 8 || Number.isNaN(iParsed) || iParsed < 0 || iParsed > 11) {
      setFormError('সঠিক উচ্চতা লিখুন — বাংলা বা ইংরেজিতে (ফুট ৩–৮ / 3–8, ইঞ্চি ০–১১ / 0–11)।');
      setResult(null);
      return;
    }

    const totalIn = fVal * 12 + iParsed;
    const chestParsed = chest.trim() === '' ? 0 : parseFlexNumber(chest);
    const chestVal = Number.isNaN(chestParsed) ? 0 : chestParsed;
    const eduVal = EDU_LEVEL[education] || 0;

    const evaluations = RECRUITMENT_TRACKS.map((t) => {
      const rule = TRACK_RULES[t.id];
      const reasons = [];

      const ageOk =
        (age.years > rule.minAge || (age.years === rule.minAge && (age.months > 0 || age.days >= 0))) &&
        (age.years < rule.maxAge || (age.years === rule.maxAge && age.months === 0 && age.days === 0));
      if (!ageOk) reasons.push(`বয়স ${rule.minAge}–${rule.maxAge} বছর হতে হবে (আপনার ${age.years} বছর)`);

      const reqH = gender === 'male' ? rule.maleH : rule.femaleH;
      const heightOk = totalIn >= reqH;
      if (!heightOk) reasons.push(`ন্যূনতম উচ্চতা ${Math.floor(reqH / 12)}'${reqH % 12}" প্রয়োজন`);

      const eduOk = eduVal >= rule.minEdu;
      if (!eduOk) reasons.push('শিক্ষাগত যোগ্যতা পূরণ হয়নি');

      const chestOk = gender === 'female' || chestVal <= 0 || chestVal >= rule.maleChest;
      if (!chestOk) reasons.push(`বুক স্বাভাবিক ${rule.maleChest}"+ প্রয়োজন`);

      const maritalOk = !rule.mustUnmarried || marital === 'unmarried';
      if (!maritalOk) reasons.push(marital === '' ? 'বৈবাহিক অবস্থা (অবিবাহিত) সিলেক্ট করুন' : 'এই পদের জন্য অবিবাহিত হতে হবে');

      return {
        track: t,
        eligible: ageOk && heightOk && eduOk && chestOk && maritalOk,
        reasons,
      };
    });

    setFormError('');
    setResult({
      age,
      evaluations,
      eligibleCount: evaluations.filter((ev) => ev.eligible).length,
      heightText: `${Math.floor(totalIn / 12)}'${Math.round(totalIn % 12)}"`,
    });
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  };

  const handleReset = () => {
    setDob('');
    setRefDate('');
    setGender('');
    setEducation('');
    setFeet('');
    setInches('');
    setChest('');
    setMarital('');
    setFormError('');
    setResult(null);
  };

  return (
    <div className="space-y-8">
      {/* Submit-based Manual Eligibility Checker */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-[#11192b]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
              নিয়োগ যোগ্যতা যাচাইকারী
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              নিজের সঠিক তথ্য দিয়ে সাবমিট করুন — TRC, SI, সার্জেন্ট ও ASP যোগ্যতা সাথে সাথে দেখা যাবে
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> রিসেট
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                জন্মতারিখ <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                সার্কুলারের তারিখ <span className="text-slate-400">(খালি থাকলে আজ)</span>
              </label>
              <input
                type="date"
                value={refDate}
                onChange={(e) => setRefDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                লিঙ্গ <span className="text-rose-500">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">নির্বাচন করুন</option>
                <option value="male">পুরুষ (Male)</option>
                <option value="female">নারী (Female)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                শিক্ষাগত যোগ্যতা <span className="text-rose-500">*</span>
              </label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">নির্বাচন করুন</option>
                <option value="ssc">এসএসসি (SSC)</option>
                <option value="hsc">এইচএসসি (HSC)</option>
                <option value="grad">স্নাতক (Honors/Pass)</option>
                <option value="masters">স্নাতকোত্তর (Masters)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                উচ্চতা (ফুট) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={feet}
                onChange={(e) => setFeet(e.target.value)}
                placeholder="যেমন: ৫ বা 5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                উচ্চতা (ইঞ্চি) <span className="text-slate-400">(খালি থাকলে ০)</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={inches}
                onChange={(e) => setInches(e.target.value)}
                placeholder="যেমন: ৬ বা 6"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                বুক স্বাভাবিক (ইঞ্চি) <span className="text-slate-400">(ঐচ্ছিক)</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                placeholder="যেমন: ৩২ বা 32"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
                বৈবাহিক অবস্থা <span className="text-rose-500">*</span>
              </label>
              <select
                value={marital}
                onChange={(e) => setMarital(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0e2444] focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">নির্বাচন করুন</option>
                <option value="unmarried">অবিবাহিত (Unmarried)</option>
                <option value="married">বিবাহিত (Married)</option>
              </select>
            </div>
          </div>

          {formError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#0e2444] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#16345f] sm:w-auto dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              যোগ্যতা যাচাই করুন
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              * কোটা ও সর্বশেষ PHQ/BPSC সার্কুলার অনুযায়ী শর্তাবলি ভিন্ন হতে পারে।
            </p>
          </div>

          {/* Result Shown ONLY After Submit */}
          {result && (
            <div ref={resultRef} className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <p className="text-slate-600 dark:text-slate-300">
                  বয়স ({result.age.usedToday ? 'আজ অনুযায়ী' : 'সার্কুলার অনুযায়ী'}):{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {result.age.years} বছর {result.age.months} মাস {result.age.days} দিন
                  </strong>{' '}
                  · উচ্চতা: <strong className="font-mono text-slate-900 dark:text-white">{result.heightText}</strong>
                </p>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${result.eligibleCount > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'}`}>
                  যোগ্য পদ: {result.eligibleCount} / ৪টি
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {result.evaluations.map(({ track, eligible, reasons }) => (
                  <div
                    key={track.id}
                    className={`rounded-xl border p-3.5 ${
                      eligible
                        ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/70 dark:bg-emerald-950/25'
                        : 'border-rose-200/80 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20'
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
                      <p className="mt-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        ✓ আপনি প্রাথমিকভাবে যোগ্য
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
            </div>
          )}
        </form>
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
