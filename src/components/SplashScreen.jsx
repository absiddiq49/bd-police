import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 1050);
    const t2 = setTimeout(() => onFinish?.(), 1380);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      onClick={() => {
        setExiting(true);
        setTimeout(() => onFinish?.(), 180);
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#091426] px-6 text-white transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={`${import.meta.env.BASE_URL}logo-512.png?v=9`}
        alt="পুলিশ প্রস্তুতি প্রো"
        className="splash-shield h-26 w-26 rounded-[22px] shadow-2xl ring-1 ring-amber-400/25 sm:h-28 sm:w-28"
      />
      <h1 className="mt-5 text-xl font-bold text-white sm:text-2xl">
        পুলিশ প্রস্তুতি প্রো
      </h1>
      <p className="mt-1 text-xs text-slate-400">
        নিয়োগ · পদোন্নতি · আইন ও ড্রাফটিং
      </p>
      <div className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-white/10">
        <div className="splash-bar h-full rounded-full bg-[#c88a14]" />
      </div>
    </div>
  );
}
