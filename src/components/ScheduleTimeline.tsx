"use client";

import React, { useEffect, useRef, useState } from "react";
import { WEDDING_CONFIG } from "@/config/wedding";
import { FlowerNode, SectionHeading } from "./Ornaments";

/**
 * Vertical timeline whose flower marker glides down the line as the guest scrolls.
 */
export function ScheduleTimeline() {
  const { schedule } = WEDDING_CONFIG;
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = listRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const anchor = window.innerHeight * 0.58;
      const next = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
      setProgress(next);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const count = schedule.items.length;

  return (
    <section className="section schedule-section" aria-labelledby="schedule-heading" data-reveal>
      <SectionHeading id="schedule-heading">{schedule.heading}</SectionHeading>

      <ol
        ref={listRef}
        className="timeline"
        style={{ "--progress": progress } as React.CSSProperties}
      >
        <span className="timeline-track" aria-hidden="true" />
        <span className="timeline-fill" aria-hidden="true" />
        <span className="timeline-marker" aria-hidden="true">
          <FlowerNode />
        </span>
        {schedule.items.map((item, idx) => {
          const reached = progress >= (idx + 0.5) / count - 0.02;
          return (
            <li key={item.time + item.title} className={`timeline-row ${reached ? "is-reached" : ""}`}>
              <span className="timeline-time">{item.time}</span>
              <span className="timeline-dot" aria-hidden="true" />
              <span className="timeline-title">{item.title}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
