import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string;
  className?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, className = '' }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      
      if (difference <= 0) {
        setIsExpired(true);
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      setIsExpired(false);
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (isExpired) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2 ${className}`} dir="ltr">
      <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-2 py-1 shadow-inner">
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-xs font-black text-white leading-none">{timeLeft.days.toString().padStart(2, '0')}</span>
          <span className="text-[8px] text-zinc-400 font-bold uppercase">d</span>
        </div>
        <span className="text-zinc-500 font-bold text-xs mb-2">:</span>
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-xs font-black text-white leading-none">{timeLeft.hours.toString().padStart(2, '0')}</span>
          <span className="text-[8px] text-zinc-400 font-bold uppercase">h</span>
        </div>
        <span className="text-zinc-500 font-bold text-xs mb-2">:</span>
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-xs font-black text-white leading-none">{timeLeft.minutes.toString().padStart(2, '0')}</span>
          <span className="text-[8px] text-zinc-400 font-bold uppercase">m</span>
        </div>
        <span className="text-zinc-500 font-bold text-xs mb-2">:</span>
        <div className="flex flex-col items-center min-w-[24px]">
          <span className="text-xs font-black text-amber-400 leading-none">{timeLeft.seconds.toString().padStart(2, '0')}</span>
          <span className="text-[8px] text-amber-500/70 font-bold uppercase">s</span>
        </div>
      </div>
    </div>
  );
};
