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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#eff6ff] via-white to-[#dbeafe] px-6 text-slate-900 transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={`${import.meta.env.BASE_URL}logo-512.png?v=14`}
        alt="পুলিশ প্রস্তুতি প্রো"
        className="splash-shield h-26 w-26 rounded-[24px] shadow-xl ring-1 ring-blue-200 sm:h-28 sm:w-28"
      />
      <h1 className="mt-5 text-xl font-bold text-slate-900 sm:text-2xl">
        পুলিশ প্রস্তুতি প্রো
      </h1>
      <p className="mt-1 text-xs text-slate-500">
        নিয়োগ · পদোন্নতি · আইন ও ড্রাফটিং
      </p>
      <div className="mt-6 h-[3px] w-36 overflow-hidden rounded-full bg-blue-100">
        <div className="splash-bar h-full rounded-full bg-[#1d4ed8]" />
      </div>
    </div>
  );
}
