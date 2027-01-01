import { useEffect, useMemo, useState } from 'react';
import { Flame, Zap, Trophy, Play, RotateCcw, CheckCircle2, XCircle, Sparkles, Clock } from 'lucide-react';
import { POLICE_MCQS, RECRUITMENT_MCQS } from '../data/policeData';

const OPT = ['ক', 'খ', 'গ', 'ঘ'];
const DAILY_GOAL = 5;

const RANK_BADGES = [
  { minXp: 500, label: 'ইন্সপেক্টর', tone: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' },
  { minXp: 300, label: 'এসআই (SI)', tone: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800' },
  { minXp: 150, label: 'এএসআই (ASI)', tone: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800' },
  { minXp: 50, label: 'কনস্টেবল', tone: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800' },
  { minXp: 0, label: 'রিক্রুট', tone: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' },
];

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function loadSprintStats() {
  try {
    const raw = localStorage.getItem('bp_duty_sprint');
    const parsed = raw ? JSON.parse(raw) : {};
    const today = getLocalDateKey();
    const yesterday = getYesterdayKey();
    const lastDate = parsed.lastDate || '';
    const streak = lastDate === today || lastDate === yesterday ? parsed.streak || 0 : 0;
    const todayCount = lastDate === today ? parsed.todayCount || 0 : 0;
    return {
      xp: parsed.xp || 0,
      streak,
      lastDate,
      todayCount,
      bestSprint: parsed.bestSprint || 0,
    };
  } catch {
    return { xp: 0, streak: 0, lastDate: '', todayCount: 0, bestSprint: 0 };
  }
}

export default function DutySprintCard() {
  const [stats, setStats] = useState(loadSprintStats);
  const [mode, setMode] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [timed, setTimed] = useState(true);
  const [pool, setPool] = useState([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [combo, setCombo] = useState(0);

  const allQuestions = useMemo(() => {
    const promo = POLICE_MCQS.map((q) => ({ ...q, badge: `${q.law} · ${q.year}` }));
    const recruit = RECRUITMENT_MCQS.map((q) => ({ ...q, badge: q.tag }));
    return [...promo, ...recruit];
  }, []);

  useEffect(() => {
    localStorage.setItem('bp_duty_sprint', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    if (mode !== 'playing' || !timed) return;
    if (timeLeft <= 0) {
      finishSession();
      return;
    }
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, timed, timeLeft]);

  const rankBadge = RANK_BADGES.find((b) => stats.xp >= b.minXp) || RANK_BADGES[RANK_BADGES.length - 1];
  const dailyPct = Math.min(100, Math.round((stats.todayCount / DAILY_GOAL) * 100));

  const startSprint = (isTimed) => {
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    setPool(isTimed ? shuffled : shuffled.slice(0, 5));
    setTimed(isTimed);
    setIdx(0);
    setPicked(null);
    setTimeLeft(60);
    setSessionScore(0);
    setSessionCorrect(0);
    setSessionTotal(0);
    setCombo(0);
    setMode('playing');
  };

  const finishSession = (finalScore = sessionScore) => {
    setMode('done');
    if (timed && finalScore > stats.bestSprint) {
      setStats((s) => ({ ...s, bestSprint: Math.max(s.bestSprint, finalScore) }));
    }
  };

  const recordAnswer = (isCorrect, earnedXp) => {
    const today = getLocalDateKey();
    const yesterday = getYesterdayKey();
    setStats((prev) => {
      const sameDay = prev.lastDate === today;
      const continued = prev.lastDate === yesterday;
      const nextStreak = sameDay ? Math.max(1, prev.streak) : continued ? prev.streak + 1 : 1;
      const nextToday = sameDay ? prev.todayCount + 1 : 1;
      return {
        ...prev,
        xp: prev.xp + (isCorrect ? earnedXp : 1),
        streak: nextStreak,
        lastDate: today,
        todayCount: nextToday,
      };
    });
  };

  const handlePick = (optIndex) => {
    if (picked !== null) return;
    const current = pool[idx];
    if (!current) return;
    const isCorrect = optIndex === current.answer;
    setPicked(optIndex);
    setSessionTotal((t) => t + 1);

    const nextCombo = isCorrect ? combo + 1 : 0;
    setCombo(nextCombo);
    const multiplier = nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
    const earned = isCorrect ? 10 * multiplier : 0;

    if (isCorrect) {
      setSessionCorrect((c) => c + 1);
      setSessionScore((sc) => sc + earned);
    }
    recordAnswer(isCorrect, earned);
  };

  const nextQuestion = () => {
    if (idx + 1 >= pool.length) {
      finishSession();
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
  };

  const currentQ = pool[idx];
  const multiplierLabel = combo >= 5 ? '৩x কম্বো' : combo >= 3 ? '২x কম্বো' : null;

  return (
    <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-white via-blue-50/35 to-amber-50/30 p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:from-[#11192b] dark:via-[#11192b] dark:to-[#162038]">
      {mode === 'idle' && (
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0e2444] px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-amber-400 dark:text-slate-950">
                <Zap className="h-3 w-3" /> ডিউটি ব্রেক কুইজ
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${rankBadge.tone}`}>
                <Trophy className="h-3 w-3" /> পদবি: {rankBadge.label} ({stats.xp} XP)
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                <Flame className="h-3 w-3" /> {stats.streak} দিনের স্ট্রিক
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                ডিউটির ফাঁকে ১ মিনিটে মজার প্র্যাকটিস!
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                ৬০ সেকেন্ডের র‍্যাপিড ফায়ার অথবা ৫ প্রশ্নের কুইক রাউন্ড খেলে XP জমান এবং র‍্যাংক ব্যাজ আনলক করুন।
              </p>
            </div>

            <div className="max-w-md space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <span>আজকের টার্গেট: {Math.min(stats.todayCount, DAILY_GOAL)}/{DAILY_GOAL}টি প্রশ্ন</span>
                {stats.bestSprint > 0 && <span className="font-mono text-[#b47b0e] dark:text-amber-400">বেস্ট স্প্রিন্ট: {stats.bestSprint} XP</span>}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0e2444] to-emerald-600 transition-all duration-300 dark:from-amber-400 dark:to-emerald-400"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => startSprint(true)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0e2444] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#16345f] active:scale-[0.98] dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              <Zap className="h-4 w-4" /> ৬০ সেকেন্ড স্প্রিন্ট শুরু
            </button>
            <button
              type="button"
              onClick={() => startSprint(false)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Play className="h-3.5 w-3.5" /> ৫ প্রশ্নের রিল্যাক্স কুইজ
            </button>
          </div>
        </div>
      )}

      {mode === 'playing' && currentQ && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                প্রশ্ন {idx + 1}{!timed ? ` / ${pool.length}` : ''}
              </span>
              {multiplierLabel && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                  <Flame className="h-3.5 w-3.5" /> {multiplierLabel}
                </span>
              )}
              <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">+{sessionScore} XP</span>
            </div>

            <div className="flex items-center gap-2">
              {timed && (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                    timeLeft <= 10
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                      : 'bg-blue-50 text-[#0e2444] dark:bg-blue-950/50 dark:text-amber-300'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" /> {timeLeft}s
                </span>
              )}
              <button
                type="button"
                onClick={() => finishSession()}
                className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                শেষ করুন
              </button>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#b47b0e] dark:text-amber-400">{currentQ.badge}</p>
            <h3 className="mt-1 text-base font-bold text-slate-900 sm:text-lg dark:text-white">{currentQ.question}</h3>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {currentQ.options.map((opt, oi) => {
              const isSelected = picked === oi;
              const isRight = picked !== null && oi === currentQ.answer;
              const isWrong = isSelected && oi !== currentQ.answer;
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(oi)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition active:scale-[0.99] ${
                    isRight
                      ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : isWrong
                      ? 'border-rose-400 bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>
                    <strong className="mr-1.5">{OPT[oi]})</strong> {opt}
                  </span>
                  {isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                  {isWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex flex-col justify-between gap-3 rounded-xl bg-slate-100/90 p-3.5 sm:flex-row sm:items-center dark:bg-slate-800/80">
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">{currentQ.explanation}</p>
              <button
                type="button"
                onClick={nextQuestion}
                className="shrink-0 cursor-pointer rounded-xl bg-[#0e2444] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#16345f] dark:bg-amber-400 dark:text-slate-950"
              >
                {idx + 1 >= pool.length ? 'ফলাফল দেখুন' : 'পরবর্তী প্রশ্ন →'}
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'done' && (
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" /> রাউন্ড সম্পন্ন!
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              মোট {sessionTotal}টি প্রশ্নে {sessionCorrect}টি সঠিক (+{sessionScore} XP)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              আপনার বর্তমান পদবি: <strong>{rankBadge.label}</strong> · মোট XP: <strong>{stats.xp}</strong> · স্ট্রিক: <strong>{stats.streak} দিন</strong>
            </p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => startSprint(timed)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0e2444] px-4 py-2.5 text-xs font-bold text-white sm:flex-initial dark:bg-amber-400 dark:text-slate-950"
            >
              <RotateCcw className="h-3.5 w-3.5" /> আবার খেলুন
            </button>
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              হোম
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
