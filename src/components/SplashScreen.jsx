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
        src={`${import.meta.env.BASE_URL}favicon.svg`}
        alt="পুলিশ পদোন্নতি গাইড"
        className="splash-shield h-24 w-24 drop-shadow-[0_14px_30px_rgba(245,158,11,0.35)] sm:h-28 sm:w-28"
      />
      <h1 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
        পুলিশ <span className="text-amber-400">পদোন্নতি গাইড</span>
      </h1>
      <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">
        PRB · CrPC · পেনাল কোড · অফলাইন প্রস্তুতি
      </p>
      <div className="mt-6 h-1.5 w-44 overflow-hidden rounded-full bg-white/15">
        <div className="splash-bar h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-500 to-emerald-400" />
      </div>
    </div>
  );
}
