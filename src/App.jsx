import { useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookOpen,
  Scale,
  FileText,
  CreditCard,
  Sun,
  Moon,
  Shield,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Award,
  Search,
  Eye,
  EyeOff,
  Lock,
  Download,
  Phone,
  Mail,
  WifiOff,
  Sparkles,
  Bookmark,
  UserPlus,
  ArrowUp,
  ChevronRight,
} from 'lucide-react';
import {
  POLICE_PLANS,
  RANKS,
  POLICE_SECTIONS,
  BP_FORMS,
  POLICE_CHECKLIST,
  DRAFTING_GUIDES,
  POLICE_MCQS,
  MFS_PROVIDERS,
} from './data/policeData';
import SplashScreen from './components/SplashScreen';
import CheckoutModal from './components/CheckoutModal';
import SuggestionPdfModal from './components/SuggestionPdfModal';
import RecruitmentTab from './components/RecruitmentTab';
import MfsLogo from './components/MfsLogo';

const NAV = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'recruit', label: 'নিয়োগ', icon: UserPlus },
  { id: 'exam', label: 'পদোন্নতি', icon: BookOpen },
  { id: 'law', label: 'আইন ও ফর্ম', icon: Scale },
  { id: 'packs', label: 'প্যাক', icon: CreditCard },
];

const LAW_FILTERS = ['সব', 'CrPC ১৮৯৮', 'Penal Code ১৮৬০', 'PRB ১৯৪৩', 'Evidence Act ১৮৭২', 'বিশেষ আইন'];
const YEAR_FILTERS = ['সব', '২০২৫', '২০২৪', '২০২৩', '২০২২', '২০২১', '২০২০', '২০১৯'];
const RANK_FILTERS = ['সব', 'Constable → ASI', 'ASI → SI', 'SI → Inspector'];
const OPT = ['ক', 'খ', 'গ', 'ঘ'];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function fmtTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState('home');
  const [dark, setDark] = useState(() => loadJson('bp_dark', false));
  const [access, setAccess] = useState(() =>
    loadJson('bp_access', { remainingExams: 1, examPackActive: false, pdfUnlocked: false })
  );
  const [checked, setChecked] = useState(() => loadJson('bp_checklist', []));
  const [bookmarks, setBookmarks] = useState(() => loadJson('bp_bookmarks', []));
  const [examHistory, setExamHistory] = useState(() => loadJson('bp_history', []));

  // Filters
  const [lawFilter, setLawFilter] = useState('সব');
  const [lawQuery, setLawQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('সব');
  const [rankFilter, setRankFilter] = useState('সব');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  // Flashcard
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Timed Exam
  const [examActive, setExamActive] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examQs, setExamQs] = useState([]);
  const [examAns, setExamAns] = useState({});
  const [examTime, setExamTime] = useState(0);
  const [negEnabled, setNegEnabled] = useState(false);

  // Modals
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('bp_dark', JSON.stringify(dark));
  }, [dark]);

  useEffect(() => localStorage.setItem('bp_access', JSON.stringify(access)), [access]);
  useEffect(() => localStorage.setItem('bp_checklist', JSON.stringify(checked)), [checked]);
  useEffect(() => localStorage.setItem('bp_bookmarks', JSON.stringify(bookmarks)), [bookmarks]);
  useEffect(() => localStorage.setItem('bp_history', JSON.stringify(examHistory)), [examHistory]);

  useEffect(() => {
    if (!examActive || examSubmitted) return;
    if (examTime <= 0) {
      submitExam();
      return;
    }
    const timer = setInterval(() => setExamTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examActive, examSubmitted, examTime]);

  const dailySection = POLICE_SECTIONS[new Date().getDate() % POLICE_SECTIONS.length];
  const flashCard = POLICE_SECTIONS[cardIdx % POLICE_SECTIONS.length];

  const filteredSections = useMemo(() => {
    const q = lawQuery.trim().toLowerCase();
    return POLICE_SECTIONS.filter((s) => {
      if (lawFilter !== 'সব' && s.law !== lawFilter) return false;
      if (
        q &&
        !s.ref.toLowerCase().includes(q) &&
        !s.title.toLowerCase().includes(q) &&
        !s.note.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [lawFilter, lawQuery]);

  const filteredMcqs = useMemo(() => {
    return POLICE_MCQS.filter((q) => {
      if (yearFilter !== 'সব' && q.year !== yearFilter) return false;
      if (rankFilter !== 'সব' && q.rank !== rankFilter) return false;
      return true;
    });
  }, [yearFilter, rankFilter]);

  const startExam = () => {
    if (access.remainingExams <= 0) {
      setCheckoutPlan(POLICE_PLANS[0]);
      return;
    }
    const pool = filteredMcqs.length >= 4 ? filteredMcqs : POLICE_MCQS;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 15);
    setExamQs(shuffled);
    setExamAns({});
    setExamTime(shuffled.length * 30);
    setExamSubmitted(false);
    setExamActive(true);
    setTab('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitExam = () => {
    if (examSubmitted) return;
    let correct = 0;
    let wrong = 0;
    examQs.forEach((q) => {
      if (examAns[q.id] === undefined) return;
      if (examAns[q.id] === q.answer) correct += 1;
      else wrong += 1;
    });
    const score = negEnabled ? Math.max(0, Number((correct - wrong * 0.25).toFixed(2))) : correct;
    const pct = examQs.length ? Math.round((score / examQs.length) * 100) : 0;
    setExamSubmitted(true);
    setAccess((p) => ({ ...p, remainingExams: Math.max(0, p.remainingExams - 1) }));
    setExamHistory((h) => [{ date: new Date().toLocaleDateString('bn-BD'), score, total: examQs.length, pct }, ...h].slice(0, 10));
  };

  const examStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    examQs.forEach((q) => {
      if (examAns[q.id] === undefined) return;
      if (examAns[q.id] === q.answer) correct += 1;
      else wrong += 1;
    });
    const skipped = examQs.length - correct - wrong;
    const score = negEnabled ? Math.max(0, Number((correct - wrong * 0.25).toFixed(2))) : correct;
    const pct = examQs.length ? Math.round((score / examQs.length) * 100) : 0;
    return { correct, wrong, skipped, score, pct, passed: pct >= 50 };
  }, [examQs, examAns, negEnabled]);

  const handleUnlocked = (planId) => {
    if (planId === 'exam-49') {
      setAccess((p) => ({ ...p, examPackActive: true, remainingExams: p.remainingExams + 10 }));
    } else if (planId === 'pdf-99') {
      setAccess((p) => ({ ...p, pdfUnlocked: true }));
    }
  };

  const toggleBookmark = (id) => {
    setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
  };

  const toggleCheck = (id) => {
    setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  };

  const go = (id) => {
    setTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden pb-20 md:pb-8">
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Modern Clean Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 shadow-xs backdrop-blur-lg dark:border-slate-800/80 dark:bg-[#091224]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <button onClick={() => go('home')} className="flex items-center gap-2.5 text-left focus:outline-none">
            <img src={`${import.meta.env.BASE_URL}logo-192.png?v=4`} alt="Logo" className="h-10 w-10 rounded-xl shadow-md ring-1 ring-amber-400/30" />
            <div>
              <h1 className="text-base font-bold leading-none text-slate-900 sm:text-lg dark:text-white">
                পুলিশ প্রস্তুতি <span className="text-amber-500">প্রো</span>
              </h1>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <WifiOff className="h-2.5 w-2.5" /> নিয়োগ · পদোন্নতি · অফলাইন
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 md:flex dark:border-slate-700/80 dark:bg-slate-800/80">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                  tab === n.id
                    ? 'bg-[#0b1f3a] text-amber-300 shadow-sm dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <button
            onClick={() => setDark(!dark)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-amber-400 hover:text-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
            aria-label="থিম পরিবর্তন"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main View Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-5">
        {/* HOME */}
        {tab === 'home' && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-[#071529] via-[#0b1f3a] to-[#1e3a8a] p-6 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
                  <Shield className="h-3.5 w-3.5" /> BD বিভাগীয় পদোন্নতি প্রস্তুতি
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                  বাকি পরীক্ষা: {access.remainingExams}টি
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-bold leading-snug sm:text-3xl">
                পুলিশ <span className="text-amber-300">নিয়োগ ও পদোন্নতির</span> সম্পূর্ণ প্রস্তুতি এক অ্যাপে
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-blue-100">
                TRC কনস্টেবল, ক্যাডেট SI, সার্জেন্ট ও ASP নিয়োগ যোগ্যতা/মডেল টেস্ট এবং কনস্টেবল → এএসআই → এসআই → ইন্সপেক্টর বিভাগীয় পরীক্ষার PRB, CrPC, পেনাল কোড, বিপি ফর্ম ও ড্রাফটিং।
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  onClick={() => go('recruit')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-md hover:brightness-110"
                >
                  <UserPlus className="h-4 w-4" /> নিয়োগ প্রস্তুতি ও যোগ্যতা
                </button>
                <button
                  onClick={startExam}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  <Play className="h-4 w-4" /> পদোন্নতি MCQ পরীক্ষা দিন
                </button>
                <button
                  onClick={() => go('draft')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  <FileText className="h-4 w-4" /> ড্রাফটিং ও PDF
                </button>
              </div>
            </section>

            {/* Daily Section Spotlight */}
            <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-amber-800 dark:text-amber-300">★ আজকের কমন ধারা</span>
                <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                  {dailySection.law} · {dailySection.ref}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">{dailySection.title}</h3>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{dailySection.note}</p>
            </section>

            {/* Rank Cards */}
            <section className="grid gap-3 md:grid-cols-3">
              {RANKS.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                    {r.short}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{r.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{r.focus}</p>
                </div>
              ))}
            </section>

            {/* Study Progress Checklist */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">প্রস্তুতি চেকলিস্ট</h3>
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-amber-400">
                  {checked.length}/{POLICE_CHECKLIST.length}
                </span>
              </div>
              <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.round((checked.length / POLICE_CHECKLIST.length) * 100)}%` }}
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {POLICE_CHECKLIST.map((item) => {
                  const done = checked.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                        done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                          : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                      }`}
                    >
                      <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`} />
                      <span className={done ? 'line-through opacity-75' : ''}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Play Store Policy-Safe Disclaimer */}
            <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] leading-relaxed text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <strong>দাবিত্যাগ:</strong> এটি একটি স্বাধীন শিক্ষামূলক প্রস্তুতি অ্যাপ। বাংলাদেশ পুলিশ বা কোনো সরকারি দপ্তরের সাথে এটি সরাসরি সংশ্লিষ্ট নয়। চূড়ান্ত পরীক্ষার সিলেবাস ও নম্বর বণ্টনের জন্য পুলিশ সদর দপ্তর (PHQ)-এর সর্বশেষ বিজ্ঞপ্তি অনুসরণ করুন।
            </p>
          </>
        )}

        {/* RECRUITMENT TAB */}
        {tab === 'recruit' && <RecruitmentTab />}

        {/* EXAM TAB */}
        {tab === 'exam' && (
          <div className="space-y-4">
            {examActive ? (
              <div className="space-y-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm dark:border-blue-900/50 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      MCQ পরীক্ষা ({examQs.length} প্রশ্ন)
                    </h2>
                    <p className="text-xs text-slate-500">পাস মার্ক: ৫০% {negEnabled ? '· নেগেটিভ: -০.২৫' : '· নেগেটিভ নেই'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!examSubmitted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 font-mono text-sm font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        <Clock className="h-4 w-4" /> {fmtTime(examTime)}
                      </span>
                    )}
                    <button
                      onClick={() => setExamActive(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      বন্ধ
                    </button>
                  </div>
                </div>

                {examSubmitted && (
                  <div className={`rounded-2xl p-4 ${examStats.passed ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-rose-50 dark:bg-rose-950/30'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Award className={`h-8 w-8 ${examStats.passed ? 'text-emerald-600' : 'text-rose-600'}`} />
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {examStats.passed ? 'অভিনন্দন! উত্তীর্ণ হয়েছেন' : 'আরও অনুশীলন প্রয়োজন'}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            স্কোর: <strong>{examStats.score}/{examQs.length}</strong> · সঠিক: {examStats.correct} · ভুল: {examStats.wrong} · বাকি: {examStats.skipped} · ({examStats.pct}%)
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={startExam}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> {access.remainingExams > 0 ? 'আবার দিন' : '৳৪৯ প্যাক নিন'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {examQs.map((q, i) => (
                    <div key={q.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <div className="flex gap-2 text-[10px] font-bold">
                        <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">{q.law}</span>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{q.year}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                        {i + 1}. {q.question}
                      </p>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const sel = examAns[q.id] === oi;
                          const ok = examSubmitted && oi === q.answer;
                          const bad = examSubmitted && sel && oi !== q.answer;
                          return (
                            <button
                              key={oi}
                              disabled={examSubmitted}
                              onClick={() => setExamAns((a) => ({ ...a, [q.id]: oi }))}
                              className={`rounded-xl border px-3 py-2 text-left text-sm font-medium ${
                                ok
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                                  : bad
                                  ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                                  : sel
                                  ? 'border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <strong className="mr-1">{OPT[oi]})</strong> {opt}
                            </button>
                          );
                        })}
                      </div>
                      {examSubmitted && (
                        <p className="mt-2 rounded-lg bg-blue-50 p-2.5 text-xs text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {!examSubmitted && (
                  <button onClick={submitExam} className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white">
                    উত্তরপত্র সাবমিট করুন
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        বিগত প্যাটার্ন প্রশ্নব্যাংক ({filteredMcqs.length}টি)
                      </h2>
                      <p className="text-xs text-slate-500">
                        বাকি ক্রেডিট: <strong>{access.remainingExams}টি</strong> (প্রথম ১টি ফ্রি · এরপর ৳৪৯-এ ১০টি)
                      </p>
                    </div>
                    <button
                      onClick={startExam}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm"
                    >
                      <Play className="h-4 w-4" /> {access.remainingExams > 0 ? 'পরীক্ষা শুরু' : '৳৪৯ প্যাক নিন'}
                    </button>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <input type="checkbox" checked={negEnabled} onChange={(e) => setNegEnabled(e.target.checked)} className="rounded" />
                    নেগেটিভ মার্কিং চালু করুন (-০.২৫)
                  </label>

                  <div className="flex flex-wrap gap-1.5">
                    {YEAR_FILTERS.map((y) => (
                      <button
                        key={y}
                        onClick={() => setYearFilter(y)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          yearFilter === y ? 'bg-[#0b1f3a] text-amber-300 dark:bg-amber-400 dark:text-slate-950' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {RANK_FILTERS.map((r) => (
                      <button
                        key={r}
                        onClick={() => setRankFilter(r)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          rankFilter === r ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {examHistory.length > 0 && (
                  <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
                    <span className="font-bold text-slate-600 dark:text-slate-300">সাম্প্রতিক ফলাফল:</span>
                    {examHistory.slice(0, 4).map((h, i) => (
                      <span key={i} className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {h.score}/{h.total} ({h.pct}%)
                      </span>
                    ))}
                  </div>
                )}

                {filteredMcqs.map((q, idx) => {
                  const open = !!revealed[q.id];
                  const chosen = picked[q.id];
                  const saved = bookmarks.includes(q.id);
                  return (
                    <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                          <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">{q.law}</span>
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{q.year}</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{q.rank}</span>
                        </div>
                        <button onClick={() => toggleBookmark(q.id)} className={saved ? 'text-amber-500' : 'text-slate-400'}>
                          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-900 sm:text-base dark:text-white">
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
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-amber-400"
                      >
                        {open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {open ? 'ব্যাখ্যা লুকান' : 'উত্তর ও ব্যাখ্যা'}
                      </button>
                      {open && (
                        <p className="mt-2 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-950 dark:bg-blue-950/30 dark:text-blue-100">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* LAW & BP FORMS TAB */}
        {tab === 'law' && (
          <div className="space-y-5">
            {/* Tap-to-Flip Flashcard */}
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-amber-50/50 p-5 text-center dark:border-blue-900/50 dark:from-slate-900 dark:to-blue-950/30">
              <p className="text-xs font-bold text-blue-800 dark:text-amber-400">
                কুইক ফ্ল্যাশকার্ড ({(cardIdx % POLICE_SECTIONS.length) + 1}/{POLICE_SECTIONS.length})
              </p>
              <button
                onClick={() => setFlipped(!flipped)}
                className="mx-auto mt-3 flex min-h-36 w-full max-w-lg flex-col items-center justify-center rounded-2xl border-2 border-blue-300 bg-white p-5 shadow-sm dark:border-blue-800 dark:bg-slate-900"
              >
                {!flipped ? (
                  <>
                    <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">{flashCard.law}</span>
                    <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{flashCard.ref}</h3>
                    <p className="mt-1 text-[11px] text-slate-400">উত্তর দেখতে ট্যাপ করুন</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-base font-bold text-blue-700 dark:text-amber-400">{flashCard.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{flashCard.note}</p>
                  </>
                )}
              </button>
              <div className="mt-3 flex justify-center gap-2">
                <button
                  onClick={() => {
                    setCardIdx((i) => (i - 1 + POLICE_SECTIONS.length) % POLICE_SECTIONS.length);
                    setFlipped(false);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  ← পূর্ববর্তী
                </button>
                <button
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % POLICE_SECTIONS.length);
                    setFlipped(false);
                  }}
                  className="rounded-xl bg-[#0b1f3a] px-4 py-1.5 text-xs font-bold text-amber-300"
                >
                  পরবর্তী →
                </button>
              </div>
            </div>

            {/* BP Forms */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">বিপি (BP) ফর্ম চিট শিট</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BP_FORMS.map((f) => (
                  <div key={f.form} className="rounded-xl border border-amber-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] font-bold text-blue-700 dark:text-amber-400">{f.form}</p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{f.title}</p>
                    <p className="text-[10px] text-slate-500">{f.prb}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Searchable Sections */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={lawQuery}
                  onChange={(e) => setLawQuery(e.target.value)}
                  placeholder="ধারা বা বিষয় খুঁজুন (যেমন: ৫৪, ১৫৪, ৩০২, রিমান্ড)..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LAW_FILTERS.map((lf) => (
                  <button
                    key={lf}
                    onClick={() => setLawFilter(lf)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      lawFilter === lf ? 'bg-[#0b1f3a] text-amber-300 dark:bg-amber-400 dark:text-slate-950' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lf}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredSections.map((s, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">{s.law}</span>
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{s.ref}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900 sm:text-base dark:text-white">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DRAFTING & PDF TAB */}
        {tab === 'draft' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#0b1f3a] to-blue-800 p-5 text-white shadow-md">
              <div>
                <h2 className="text-lg font-bold">সুপার কমন সাজেশন PDF (A4 প্রিন্টেবল)</h2>
                <p className="text-xs text-blue-100">২৮+ ধারা, ৮টি বিপি ফর্ম, ২৪টি MCQ উত্তর-ব্যাখ্যা ও ৬টি ড্রাফটিং এক PDF-এ।</p>
              </div>
              {access.pdfUnlocked ? (
                <button
                  onClick={() => setShowPdf(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Download className="h-4 w-4" /> PDF ডাউনলোড
                </button>
              ) : (
                <button
                  onClick={() => setCheckoutPlan(POLICE_PLANS[1])}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950"
                >
                  <Lock className="h-4 w-4" /> ৳৯৯ দিয়ে আনলক
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {DRAFTING_GUIDES.map((g) => (
                <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                    {g.form}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{g.title}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {g.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-amber-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PACKS TAB */}
        {tab === 'packs' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">পুলিশ পদোন্নতি সাবস্ক্রিপশন</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                সহজ Send Money পেমেন্ট — bKash, Nagad, Rocket ও Upay
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {POLICE_PLANS.map((plan) => {
                const isPdf = plan.id === 'pdf-99';
                const unlocked = isPdf && access.pdfUnlocked;
                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-6 shadow-sm ${
                      isPdf
                        ? 'border-amber-400 bg-gradient-to-b from-amber-50/80 to-white dark:from-amber-950/25 dark:to-slate-900'
                        : 'border-blue-500 bg-gradient-to-b from-blue-50/80 to-white dark:from-blue-950/25 dark:to-slate-900'
                    }`}
                  >
                    <div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${isPdf ? 'bg-amber-400 text-slate-950' : 'bg-blue-700 text-white'}`}>
                        <Sparkles className="h-3 w-3" /> {plan.badge}
                      </span>
                      <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{plan.desc}</p>
                      <p className="mt-4 font-mono text-3xl font-bold text-slate-900 dark:text-white">৳{plan.price}</p>
                      <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={() => (unlocked ? setShowPdf(true) : setCheckoutPlan(plan))}
                      className={`mt-6 w-full rounded-xl py-3 text-sm font-bold text-white shadow-md ${
                        unlocked ? 'bg-emerald-600' : isPdf ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950' : 'bg-blue-700'
                      }`}
                    >
                      {unlocked ? 'সাজেশন PDF ডাউনলোড করুন' : `৳${plan.price} Send Money দিয়ে আনলক করুন`}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Official MFS Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MFS_PROVIDERS.map((m) => (
                <div key={m.id} className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex h-10 w-full items-center justify-center rounded-lg bg-white px-2 py-1 ring-1 ring-slate-100">
                    <MfsLogo id={m.id} className="max-h-7 w-full" />
                  </div>
                  <p className="mt-2 font-mono text-xs font-bold text-slate-900 dark:text-white">{m.number}</p>
                  <p className={`text-[10px] font-bold ${m.accentText}`}>Send Money</p>
                </div>
              ))}
            </div>

            {/* Contact Support */}
            <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
              <a href="tel:+8801743507177" className="inline-flex items-center gap-2 font-bold text-slate-800 hover:text-blue-600 dark:text-slate-200">
                <Phone className="h-4 w-4 text-blue-600" /> <span className="font-mono">01743-507177</span>
              </a>
              <a href="mailto:support@liveprep-bd.com" className="inline-flex items-center gap-2 font-bold text-slate-800 hover:text-blue-600 dark:text-slate-200">
                <Mail className="h-4 w-4 text-amber-500" /> support@liveprep-bd.com
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Modern Clean Footer */}
      <footer className="no-print mt-10 border-t border-slate-200/80 bg-white pt-10 pb-24 md:pb-8 dark:border-slate-800 dark:bg-[#070d1b]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <button onClick={() => go('home')} className="flex items-center gap-2.5 text-left">
                <img src={`${import.meta.env.BASE_URL}logo-192.png?v=4`} alt="Logo" className="h-9 w-9 rounded-xl shadow-md ring-1 ring-amber-400/30" />
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    পুলিশ প্রস্তুতি <span className="text-amber-500">প্রো</span>
                  </p>
                  <p className="text-[10px] font-semibold text-slate-500">নিয়োগ ও পদোন্নতি হাব</p>
                </div>
              </button>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                বাংলাদেশ পুলিশ নিয়োগ ও বিভাগীয় পদোন্নতি পরীক্ষার জন্য আধুনিক, পরিচ্ছন্ন ও অফলাইন-সমর্থিত প্রস্তুতি প্ল্যাটফর্ম।
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['bkash', 'nagad', 'rocket', 'upay'].map((m) => (
                  <button
                    key={m}
                    onClick={() => go('packs')}
                    className="flex h-7 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white px-1 py-0.5 shadow-xs hover:border-blue-400"
                    title={`${m.toUpperCase()} Send Money`}
                  >
                    <MfsLogo id={m} className="max-h-4 w-full" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">প্রস্তুতি বিভাগ</h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                {[
                  { label: 'নিয়োগ প্রস্তুতি ও যোগ্যতা', id: 'recruit' },
                  { label: 'পদোন্নতি MCQ পরীক্ষা', id: 'exam' },
                  { label: 'PRB, CrPC ও বিপি ফর্ম', id: 'law' },
                  { label: 'ড্রাফটিং ও সাজেশন PDF', id: 'draft' },
                  { label: 'সাবস্ক্রিপশন প্যাক', id: 'packs' },
                ].map((l) => (
                  <li key={l.id}>
                    <button
                      onClick={() => go(l.id)}
                      className="group flex items-center gap-1 text-slate-600 transition hover:translate-x-1 hover:text-blue-700 dark:text-slate-400 dark:hover:text-amber-400"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-700 dark:group-hover:text-amber-400" />
                      <span>{l.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">সহায়তা ও যোগাযোগ</h4>
              <div className="space-y-2 text-xs">
                <a
                  href="tel:+8801743507177"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900"
                >
                  <Phone className="h-4 w-4 text-blue-600" />
                  <span className="font-mono font-bold text-slate-900 dark:text-white">01743-507177</span>
                </a>
                <a
                  href="mailto:support@liveprep-bd.com"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900"
                >
                  <Mail className="h-4 w-4 text-amber-500" />
                  <span className="truncate font-bold text-slate-900 dark:text-white">support@liveprep-bd.com</span>
                </a>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">গুরুত্বপূর্ণ তথ্য</h4>
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                এটি একটি স্বাধীন শিক্ষামূলক অ্যাপ। বাংলাদেশ পুলিশ বা কোনো সরকারি দপ্তরের সাথে সরাসরি সংশ্লিষ্ট নয়। চূড়ান্ত তথ্যের জন্য PHQ/BPSC বিজ্ঞপ্তি অনুসরণ করুন।
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
            <p>© ২০২৬ পুলিশ প্রস্তুতি প্রো — সর্বস্বত্ব সংরক্ষিত।</p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowUp className="h-3.5 w-3.5" /> উপরে যান
            </button>
          </div>
        </div>
      </footer>

      {/* Native-Style Mobile Bottom Navigation */}
      <nav className="no-print pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-[#0b1325]/95">
        <div className="grid grid-cols-5">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition ${
                  active ? 'text-[#0b1f3a] dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'scale-110' : ''}`} />
                <span>{n.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <CheckoutModal plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} onUnlocked={handleUnlocked} />
      {showPdf && <SuggestionPdfModal onClose={() => setShowPdf(false)} />}
    </div>
  );
}
