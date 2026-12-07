"use client";

import React, { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetMs: number): TimeLeft {
  const diffSeconds = Math.floor(Math.max(0, targetMs - Date.now()) / 1000);
  return {
    days: Math.floor(diffSeconds / 86400),
    hours: Math.floor((diffSeconds % 86400) / 3600),
    minutes: Math.floor((diffSeconds % 3600) / 60),
    seconds: diffSeconds % 60,
  };
}

export function Countdown({ targetIso }: { targetIso: string }) {
  const targetMs = new Date(targetIso).getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(calculateTimeLeft(targetMs));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  if (timeLeft && Object.values(timeLeft).every((val) => val === 0)) {
    return <p className="countdown-complete">Today we celebrate forever ♡</p>;
  }

  const units: Array<{ key: keyof TimeLeft; label: string }> = [
    { key: "days", label: "Days" },
    { key: "hours", label: "Hours" },
    { key: "minutes", label: "Minutes" },
    { key: "seconds", label: "Seconds" },
  ];

  return (
    <div className="editorial-countdown" aria-label="Time remaining until the wedding">
      {units.map((unit, idx) => (
        <React.Fragment key={unit.key}>
          <div className="editorial-countdown-col">
            <span className="editorial-countdown-num">
              {timeLeft ? String(timeLeft[unit.key]).padStart(2, "0") : "--"}
            </span>
            <span className="editorial-countdown-label">{unit.label}</span>
          </div>
          {idx < units.length - 1 && (
            <span className="editorial-countdown-colon" aria-hidden="true">
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
