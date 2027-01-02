import { useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookOpen,
  Scale,
  FileText,
  Sun,
  Moon,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Award,
  Search,
  Eye,
  EyeOff,
  Download,
  Phone,
  Mail,
  Bookmark,
  UserPlus,
  ArrowUp,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';
import {
  RANKS,
  POLICE_SECTIONS,
  BP_FORMS,
  POLICE_CHECKLIST,
  DRAFTING_GUIDES,
  POLICE_MCQS,
} from './data/policeData';
import SplashScreen from './components/SplashScreen';
import SuggestionPdfModal from './components/SuggestionPdfModal';
import RecruitmentTab from './components/RecruitmentTab';
import SearchDrawer from './components/SearchDrawer';
import InstallModal from './components/InstallModal';
import DutySprintCard from './components/DutySprintCard';

const NAV = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'recruit', label: 'নিয়োগ', icon: UserPlus },
  { id: 'exam', label: 'পদোন্নতি', icon: BookOpen },
  { id: 'law', label: 'আইন ও ফর্ম', icon: Scale },
  { id: 'draft', label: 'ড্রাফটিং', icon: FileText },
];

const LAW_FILTERS = ['সব', 'CrPC ১৮৯৮', 'Penal Code ১৮৬০', 'PRB ১৯৪৩', 'Evidence Act ১৮৭২', 'বিশেষ আইন'];
const YEAR_FILTERS = ['সব', '২০২৬', '২০২৫', '২০২৪', '২০২৩', '২০২২', '২০২১', '২০২০', '২০১৯'];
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
  const [checked, setChecked] = useState(() => loadJson('bp_checklist', []));
  const [bookmarks, setBookmarks] = useState(() => loadJson('bp_bookmarks', []));
  const [examHistory, setExamHistory] = useState(() => loadJson('bp_history', []));

  const [lawFilter, setLawFilter] = useState('সব');
  const [lawQuery, setLawQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('সব');
  const [rankFilter, setRankFilter] = useState('সব');
  const [revealed, setRevealed] = useState({});
  const [picked, setPicked] = useState({});

  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [examActive, setExamActive] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examQs, setExamQs] = useState([]);
  const [examAns, setExamAns] = useState({});
  const [examTime, setExamTime] = useState(0);
  const [negEnabled, setNegEnabled] = useState(false);

  const [showPdf, setShowPdf] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    try {
      await installPrompt.userChoice;
    } catch {
      // ignore
    }
    setInstallPrompt(null);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('bp_dark', JSON.stringify(dark));
  }, [dark]);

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
      if (onlySaved && !bookmarks.includes(q.id)) return false;
      if (yearFilter !== 'সব' && q.year !== yearFilter) return false;
      if (rankFilter !== 'সব' && q.rank !== rankFilter) return false;
      return true;
    });
  }, [yearFilter, rankFilter, onlySaved, bookmarks]);

  const startExam = () => {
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

  const openPdfFull = () => {
    setShowPdf(true);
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

  const progressPct = Math.round((checked.length / POLICE_CHECKLIST.length) * 100);

  return (
    <div className="min-h-dvh-safe flex flex-col overflow-x-hidden">
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Modern Frosted Glass Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 shadow-[0_1px_12px_rgba(15,23,42,0.03)] backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0d1526]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-3.5 sm:px-6">
          <button onClick={() => go('home')} className="flex min-w-0 items-center gap-2.5 text-left focus:outline-none">
            <img src={`${import.meta.env.BASE_URL}logo-192.png?v=14`} alt="Logo" className="h-9.5 w-9.5 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-blue-200 dark:ring-blue-900" />
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold leading-snug text-slate-900 sm:text-base dark:text-white">
                বিডি পুলিশ <span className="text-[#b47b0e] dark:text-amber-400">প্রস্তুতি</span>
              </h1>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                নিয়োগ ও পদোন্নতি সহায়ক
              </p>
            </div>
          </button>

          {/* Segmented Modern Desktop Nav */}
          <nav className="hidden items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/75 p-1 md:flex dark:border-slate-700/70 dark:bg-slate-900/70">
            {NAV.map((n) => {
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => go(n.id)}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-white text-[#0e2444] shadow-xs ring-1 ring-slate-200/70 dark:bg-[#1a2640] dark:text-amber-400 dark:ring-slate-700'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {n.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 sm:px-3 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="অনুসন্ধান"
              title="ধারা, বিপি ফর্ম বা MCQ খুঁজুন"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">খুঁজুন...</span>
            </button>
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="অ্যাপ ইনস্টল"
              title="অ্যাপ ইনস্টল করুন"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={() => setDark(!dark)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="থিম পরিবর্তন"
              title={dark ? 'লাইট মোড' : 'ডার্ক মোড'}
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main key={tab} className="view-enter mx-auto w-full max-w-6xl flex-1 space-y-6 px-3.5 py-5 sm:space-y-8 sm:px-6 sm:py-8">
        {/* HOME — Light, Airy & Modern */}
        {tab === 'home' && (
          <>
            <section className="grid gap-4 sm:gap-5 lg:grid-cols-12">
              {/* Light Modern Overview Card */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-8 dark:border-slate-800 dark:bg-[#11192b]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-800 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-amber-300">
                    ১০০% ফ্রি · অফলাইন সাপোর্ট · সর্বশেষ সিলেবাস
                  </span>
                  <h2 className="mt-3.5 text-xl font-bold leading-snug text-slate-900 sm:mt-4 sm:text-3xl dark:text-white">
                    নিয়োগ থেকে পদোন্নতি — সব প্রস্তুতি গুছিয়ে এক জায়গায়
                  </h2>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    TRC কনস্টেবল, ক্যাডেট SI, সার্জেন্ট ও ASP নিয়োগের যোগ্যতা যাচাই এবং বিভাগীয় পদোন্নতি পরীক্ষার PRB, CrPC, পেনাল কোড, বিপি ফর্ম ও ড্রাফটিং।
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    onClick={startExam}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0e2444] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#16345f] active:scale-[0.99] sm:w-auto dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
                  >
                    <Play className="h-4 w-4" /> পদোন্নতি পরীক্ষা শুরু
                  </button>
                  <button
                    onClick={() => go('recruit')}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 active:scale-[0.99] sm:w-auto dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserPlus className="h-4 w-4" /> নিয়োগ যোগ্যতা যাচাই
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-xs sm:gap-4 dark:border-slate-800">
                  <div>
                    <p className="font-mono text-lg font-bold text-[#0e2444] sm:text-xl dark:text-white">{examHistory.length}</p>
                    <p className="text-slate-500 dark:text-slate-400">সম্পন্ন পরীক্ষা</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-bold text-emerald-700 sm:text-xl dark:text-emerald-400">{progressPct}%</p>
                    <p className="text-slate-500 dark:text-slate-400">চেকলিস্ট সম্পন্ন</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlySaved(true);
                      go('exam');
                    }}
                    className="cursor-pointer text-left focus:outline-none"
                  >
                    <p className="font-mono text-lg font-bold text-[#b47b0e] sm:text-xl dark:text-amber-400">{bookmarks.length}</p>
                    <p className="text-slate-500 underline-offset-2 hover:underline dark:text-slate-400">সংরক্ষিত প্রশ্ন</p>
                  </button>
                </div>
              </div>

              {/* Right Column: Daily Section + Quick Access */}
              <div className="flex flex-col gap-3.5 sm:gap-4 lg:col-span-4">
                <div className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-amber-900/40 dark:from-amber-950/20 dark:to-[#11192b]">
                  <p className="text-[11px] font-semibold text-[#b47b0e] dark:text-amber-400">আজকের গুরুত্বপূর্ণ ধারা</p>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                    {dailySection.law} · {dailySection.ref}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">{dailySection.title}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{dailySection.note}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'নিয়োগ যাচাই', sub: 'TRC · SI · সার্জেন্ট', id: 'recruit', icon: UserPlus, tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' },
                    { label: 'বিগত প্রশ্ন', sub: `${POLICE_MCQS.length}টি মডেল MCQ`, id: 'exam', icon: BookOpen, tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' },
                    { label: 'আইন ও ফর্ম', sub: `${BP_FORMS.length}টি বিপি ফর্ম`, id: 'law', icon: Scale, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' },
                    { label: 'ড্রাফটিং ও PDF', sub: 'ফ্রি A4 সাজেশন', id: 'draft', icon: FileText, tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
                  ].map((q) => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={q.id}
                        onClick={() => go(q.id)}
                        className="group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.03)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-[#11192b] dark:hover:border-slate-700"
                      >
                        <span className={`flex h-8 w-8 items-center justify-center rounded-xl transition group-hover:scale-105 ${q.tone}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">{q.label}</span>
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400">{q.sub}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Duty Break Rapid-Fire Quiz & Streak */}
            <DutySprintCard />

            {/* Clean Editorial Promotion Ranks */}
            <section className="space-y-3">
              <div className="flex items-end justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">বিভাগীয় পদোন্নতি ট্র্যাক</h2>
                <button onClick={() => go('exam')} className="cursor-pointer text-xs font-semibold text-[#0e2444] hover:underline dark:text-amber-400">
                  সব প্রশ্ন দেখুন →
                </button>
              </div>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white md:grid md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#11192b]">
                {RANKS.map((r) => (
                  <button
                    type="button"
                    key={r.id}
                    onClick={() => {
                      setRankFilter(r.short);
                      setOnlySaved(false);
                      go('exam');
                    }}
                    className="group cursor-pointer p-5 text-left transition hover:bg-slate-50/80 dark:hover:bg-slate-800/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{r.short}</p>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#0e2444] dark:group-hover:text-amber-400" />
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{r.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{r.focus}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Clean Study Checklist */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#11192b]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">প্রস্তুতি চেকলিস্ট</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">আপনার পড়া অধ্যায়গুলো টিক দিয়ে অগ্রগতি রাখুন</p>
                </div>
                <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                  {checked.length}/{POLICE_CHECKLIST.length}
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {POLICE_CHECKLIST.map((item) => {
                  const done = checked.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition sm:text-sm ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200'
                      }`}
                    >
                      <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'}`} />
                      <span className={done ? 'line-through opacity-75' : ''}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* RECRUITMENT TAB */}
        {tab === 'recruit' && <RecruitmentTab />}

        {/* EXAM TAB */}
        {tab === 'exam' && (
          <div className="space-y-5">
            {examActive ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11192b]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      MCQ পরীক্ষা ({examQs.length} প্রশ্ন)
                    </h2>
                    <p className="text-xs text-slate-500">পাস মার্ক: ৫০% {negEnabled ? '· নেগেটিভ: -০.২৫' : '· নেগেটিভ নেই'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!examSubmitted && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-sm font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        <Clock className="h-4 w-4" /> {fmtTime(examTime)}
                      </span>
                    )}
                    <button
                      onClick={() => setExamActive(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      বন্ধ
                    </button>
                  </div>
                </div>

                {examSubmitted && (
                  <div className={`rounded-xl border p-4 ${examStats.passed ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/25' : 'border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/25'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Award className={`h-7 w-7 ${examStats.passed ? 'text-emerald-600' : 'text-rose-600'}`} />
                        <div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {examStats.passed ? 'অভিনন্দন, আপনি উত্তীর্ণ হয়েছেন' : 'আরও অনুশীলন প্রয়োজন'}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            স্কোর: <strong>{examStats.score}/{examQs.length}</strong> · সঠিক: {examStats.correct} · ভুল: {examStats.wrong} · বাকি: {examStats.skipped} ({examStats.pct}%)
                          </p>
                        </div>
                      </div>
                      <button onClick={startExam} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e2444] px-4 py-2 text-xs font-bold text-white">
                        <RotateCcw className="h-3.5 w-3.5" /> আবার দিন
                      </button>
                    </div>
                  </div>
                )}

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {examQs.map((q, i) => (
                    <div key={q.id} className="py-4">
                      <p className="text-[11px] font-medium text-slate-500">{q.law} · {q.year}</p>
                      <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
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
                              className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                                ok
                                  ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                                  : bad
                                  ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                                  : sel
                                  ? 'border-[#0e2444] bg-slate-100 font-semibold text-slate-900 dark:border-amber-400 dark:bg-slate-800 dark:text-white'
                                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                              }`}
                            >
                              <strong className="mr-1.5">{OPT[oi]})</strong> {opt}
                            </button>
                          );
                        })}
                      </div>
                      {examSubmitted && (
                        <p className="mt-2 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {!examSubmitted && (
                  <button onClick={submitExam} className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700">
                    উত্তরপত্র সাবমিট করুন
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11192b]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        পদোন্নতি প্রশ্নব্যাংক ({filteredMcqs.length}টি)
                      </h2>
                      <p className="text-xs text-slate-500">
                        ১৫টি প্রশ্নের টাইমড মডেল টেস্ট · সবার জন্য সম্পূর্ণ ফ্রি ও আনলিমিটেড
                      </p>
                    </div>
                    <button
                      onClick={startExam}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e2444] px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110 dark:bg-amber-400 dark:text-slate-950"
                    >
                      <Play className="h-4 w-4" /> পরীক্ষা শুরু
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <input type="checkbox" checked={negEnabled} onChange={(e) => setNegEnabled(e.target.checked)} className="rounded" />
                      নেগেটিভ মার্কিং (-০.২৫)
                    </label>
                    <button
                      type="button"
                      onClick={() => setOnlySaved((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        onlySaved
                          ? 'bg-[#c88a14] text-slate-950'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${onlySaved ? 'fill-current' : ''}`} />
                      শুধু সংরক্ষিত ({bookmarks.length})
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {YEAR_FILTERS.map((y) => (
                      <button
                        key={y}
                        onClick={() => setYearFilter(y)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          yearFilter === y ? 'bg-[#0e2444] text-white dark:bg-amber-400 dark:text-slate-950' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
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
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          rankFilter === r ? 'bg-[#c88a14] text-slate-950' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {examHistory.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold">সাম্প্রতিক স্কোর:</span>
                    {examHistory.slice(0, 4).map((h, i) => (
                      <span key={i} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-900">
                        {h.score}/{h.total} ({h.pct}%)
                      </span>
                    ))}
                  </div>
                )}

                <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#11192b]">
                  {filteredMcqs.map((q, idx) => {
                    const open = !!revealed[q.id];
                    const chosen = picked[q.id];
                    const saved = bookmarks.includes(q.id);
                    return (
                      <div key={q.id} className="p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {q.law} · {q.year} · {q.rank}
                          </p>
                          <button onClick={() => toggleBookmark(q.id)} className={saved ? 'text-[#c88a14]' : 'text-slate-400 hover:text-slate-600'}>
                            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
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
                          <p className="mt-2 rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* LAW & BP FORMS */}
        {tab === 'law' && (
          <div className="space-y-6">
            {/* Calm Flashcard */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-[#11192b]">
              <p className="text-xs font-medium text-slate-500">
                রিভিশন কার্ড ({(cardIdx % POLICE_SECTIONS.length) + 1}/{POLICE_SECTIONS.length})
              </p>
              <button
                onClick={() => setFlipped(!flipped)}
                className="mx-auto mt-3 flex min-h-36 w-full max-w-lg flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 transition hover:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900"
              >
                {!flipped ? (
                  <>
                    <span className="text-xs font-semibold text-[#b47b0e] dark:text-amber-400">{flashCard.law}</span>
                    <h3 className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">{flashCard.ref}</h3>
                    <p className="mt-2 text-[11px] text-slate-400">অর্থ দেখতে ট্যাপ করুন</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{flashCard.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{flashCard.note}</p>
                  </>
                )}
              </button>
              <div className="mt-3 flex justify-center gap-2">
                <button
                  onClick={() => {
                    setCardIdx((i) => (i - 1 + POLICE_SECTIONS.length) % POLICE_SECTIONS.length);
                    setFlipped(false);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  পূর্ববর্তী
                </button>
                <button
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % POLICE_SECTIONS.length);
                    setFlipped(false);
                  }}
                  className="rounded-lg bg-[#0e2444] px-4 py-1.5 text-xs font-semibold text-white dark:bg-amber-400 dark:text-slate-950"
                >
                  পরবর্তী
                </button>
              </div>
            </div>

            {/* BP Forms Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11192b]">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">বিপি (BP) ফর্ম তালিকা</h2>
                <button onClick={() => go('draft')} className="text-xs font-semibold text-[#0e2444] hover:underline dark:text-amber-400">
                  ড্রাফটিং নমুনা →
                </button>
              </div>
              <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x lg:grid-cols-4 dark:divide-slate-800">
                {BP_FORMS.map((f) => (
                  <div key={f.form} className="p-4">
                    <p className="text-xs font-bold text-[#0e2444] dark:text-amber-400">{f.form}</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{f.title}</p>
                    <p className="text-[11px] text-slate-500">{f.prb}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Section Search */}
            <div className="space-y-3">
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#11192b]">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={lawQuery}
                    onChange={(e) => setLawQuery(e.target.value)}
                    placeholder="ধারা বা বিষয় খুঁজুন (যেমন: ৫৪, ১৫৪, ৩০২)..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0e2444] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LAW_FILTERS.map((lf) => (
                    <button
                      key={lf}
                      onClick={() => setLawFilter(lf)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                        lawFilter === lf ? 'bg-[#0e2444] text-white dark:bg-amber-400 dark:text-slate-950' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {lf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#11192b]">
                {filteredSections.map((s, idx) => (
                  <div key={idx} className="p-4">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {s.law} · <span className="text-[#b47b0e] dark:text-amber-400">{s.ref}</span>
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900 sm:text-base dark:text-white">{s.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">{s.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DRAFTING & PDF */}
        {tab === 'draft' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-200/80 bg-blue-50/50 p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#11192b]">
              <div>
                <p className="text-[11px] font-semibold text-blue-800 dark:text-amber-400">A4 প্রিন্টেবল সাজেশন · সবার জন্য ফ্রি</p>
                <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">সুপার কমন সাজেশন PDF</h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {POLICE_SECTIONS.length}টি ধারা, {BP_FORMS.length}টি বিপি ফর্ম, {POLICE_MCQS.length}টি MCQ ও {DRAFTING_GUIDES.length}টি ড্রাফটিং নমুনা এক ফাইলে।
                </p>
              </div>
              <button
                onClick={openPdfFull}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 sm:w-auto"
              >
                <Download className="h-4 w-4" /> সম্পূর্ণ PDF ডাউনলোড
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {DRAFTING_GUIDES.map((g) => (
                <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11192b]">
                  <p className="text-[11px] font-semibold text-[#b47b0e] dark:text-amber-400">{g.form}</p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{g.title}</h3>
                  <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:border-slate-800 dark:text-slate-300">
                    {g.points.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modern Refined Footer */}
      <footer className="no-print mt-12 border-t border-slate-200/90 bg-white pt-10 pb-24 md:pb-8 dark:border-slate-800 dark:bg-[#0d1526]">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <img src={`${import.meta.env.BASE_URL}logo-192.png?v=14`} alt="Logo" className="h-9.5 w-9.5 rounded-xl shadow-sm ring-1 ring-blue-200 dark:ring-blue-900" />
                <div>
                  <p className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                    বিডি পুলিশ <span className="text-[#b47b0e] dark:text-amber-400">প্রস্তুতি</span>
                  </p>
                  <p className="text-[11px] text-slate-500">নিয়োগ ও পদোন্নতি সহায়ক</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                বাংলাদেশের পুলিশ নিয়োগ ও বিভাগীয় পদোন্নতি পরীক্ষার্থীদের জন্য পরিচ্ছন্ন, সম্পূর্ণ ফ্রি ও অফলাইন-সমর্থিত প্রস্তুতি মাধ্যম।
              </p>
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" /> অ্যাপ ইনস্টল করুন
              </button>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">দ্রুত সূচি</h4>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                {[
                  { label: 'নিয়োগ ও যোগ্যতা যাচাই', id: 'recruit' },
                  { label: 'পদোন্নতি MCQ পরীক্ষা', id: 'exam' },
                  { label: 'আইন ও বিপি ফর্ম', id: 'law' },
                  { label: 'ড্রাফটিং ও সাজেশন PDF', id: 'draft' },
                ].map((l) => (
                  <li key={l.id}>
                    <button onClick={() => go(l.id)} className="inline-flex cursor-pointer items-center gap-1 transition hover:text-[#0e2444] dark:hover:text-amber-400">
                      <ChevronRight className="h-3 w-3" /> {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">যোগাযোগ</h4>
              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <a href="tel:+8801743507177" className="flex items-center gap-2 transition hover:text-[#0e2444] dark:hover:text-amber-400">
                  <Phone className="h-3.5 w-3.5" /> <span className="font-mono">01743-507177</span>
                </a>
                <a href="mailto:support@liveprep-bd.com" className="flex items-center gap-2 transition hover:text-[#0e2444] dark:hover:text-amber-400">
                  <Mail className="h-3.5 w-3.5" /> support@liveprep-bd.com
                </a>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">তথ্য</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                এটি একটি স্বাধীন শিক্ষামূলক অ্যাপ; বাংলাদেশ পুলিশ বা কোনো সরকারি দপ্তরের সাথে সংশ্লিষ্ট নয়। সর্বশেষ তথ্যের জন্য PHQ/BPSC বিজ্ঞপ্তি অনুসরণ করুন।
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-[11px] text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
            <p>© ২০২৬–২০২৭ বিডি পুলিশ প্রস্তুতি (BD Police Prostuti)</p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200/80 px-2.5 py-1 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ArrowUp className="h-3 w-3" /> উপরে যান
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav (iOS Safe-Area Ready) */}
      <nav className="no-print pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200/90 bg-white/95 shadow-[0_-4px_20px_rgba(15,23,42,0.05)] backdrop-blur-lg md:hidden dark:border-slate-800 dark:bg-[#0e1628]/95">
        <div className="grid grid-cols-5 px-1 py-1">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = tab === n.id;
            return (
              <button
                type="button"
                key={n.id}
                onClick={() => go(n.id)}
                className={`relative flex min-h-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-blue-50/90 text-[#0e2444] dark:bg-amber-400/10 dark:text-amber-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{n.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <SearchDrawer open={searchOpen} onClose={() => setSearchOpen(false)} onJump={go} />
      <InstallModal open={installOpen} onClose={() => setInstallOpen(false)} installPrompt={installPrompt} onInstall={handleInstall} />
      {showPdf && <SuggestionPdfModal onClose={() => setShowPdf(false)} />}
    </div>
  );
}
