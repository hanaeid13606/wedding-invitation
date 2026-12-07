"use client";

import React, { useEffect, useRef, useState } from "react";
import { WEDDING_CONFIG } from "@/config/wedding";
import { ArabicWaxSeal } from "./Ornaments";

interface EnvelopeGateProps {
  onStartOpen: () => void;
  onOpened: () => void;
}

type Stage = "sealed" | "glow" | "open" | "reveal";

export function EnvelopeGate({ onStartOpen, onOpened }: EnvelopeGateProps) {
  const [stage, setStage] = useState<Stage>("sealed");
  const timers = useRef<number[]>([]);
  const { couple } = WEDDING_CONFIG;

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const handleOpen = () => {
    if (stage !== "sealed") return;
    setStage("glow");
    onStartOpen();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [toOpen, toReveal, toDone] = reduced ? [50, 120, 200] : [750, 2150, 2900];
    timers.current.push(
      // Light seeps through the seams, then the flaps fold away from the seal
      window.setTimeout(() => setStage("open"), toOpen),
      // Golden light floods the screen
      window.setTimeout(() => setStage("reveal"), toReveal),
      window.setTimeout(() => onOpened(), toDone),
    );
  };

  return (
    <section
      className={`envelope-gate stage-${stage}`}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
      aria-label={`Tap the wax seal to open ${couple.closingSignature}'s wedding invitation`}
    >
      <div className="envelope-light" aria-hidden="true" />
      <div className="envelope-rays" aria-hidden="true" />

      <div className="envelope-flaps" aria-hidden="true">
        <div className="env-flap env-flap-left">
          <div className="env-face" />
        </div>
        <div className="env-flap env-flap-right">
          <div className="env-face" />
        </div>
        <div className="env-flap env-flap-bottom">
          <div className="env-face" />
        </div>
        <div className="env-flap env-flap-top">
          <div className="env-face" />
          <div className="envelope-seal">
            <ArabicWaxSeal lines={couple.sealLines} />
          </div>
        </div>
      </div>

      <svg className="envelope-seams" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 L50 48 L100 0 M0 100 L50 56 L100 100" vectorEffect="non-scaling-stroke" />
      </svg>

      <p className="envelope-hint">Tap the seal to open</p>
    </section>
  );
}
