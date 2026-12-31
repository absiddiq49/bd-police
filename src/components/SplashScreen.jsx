import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 1350);
    const t2 = setTimeout(() => onFinish?.(), 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      onClick={() => {
        setExiting(true);
        setTimeout(() => onFinish?.(), 200);
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#061224] via-[#0b1f3a] to-[#1e3a8a] px-6 text-white transition-all duration-400 ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={`${import.meta.env.BASE_URL}logo-512.png?v=5`}
        alt="পুলিশ প্রস্তুতি প্রো"
        className="splash-shield h-28 w-28 rounded-3xl shadow-2xl ring-1 ring-amber-400/30 sm:h-32 sm:w-32"
      />
      <h1 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
        পুলিশ প্রস্তুতি <span className="text-amber-400">প্রো</span>
      </h1>
      <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">
        নিয়োগ · পদোন্নতি · আইন · ড্রাফটিং — এক প্ল্যাটফর্মে
      </p>
      <div className="mt-6 h-1.5 w-44 overflow-hidden rounded-full bg-white/15">
        <div className="splash-bar h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-500 to-emerald-400" />
      </div>
    </div>
  );
}
