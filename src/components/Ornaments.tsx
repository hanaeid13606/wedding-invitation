import React from "react";

/* --------------------------------------------------------------------------
   Small dividers & icons
   -------------------------------------------------------------------------- */

export function FlourishDivider({ className = "" }: { className?: string }) {
  const half = (
    <>
      <path d="M4 8 H58" strokeWidth="0.8" />
      <path d="M58 8 C62 3.6 69 3.6 71 8 C69.6 11 65.6 11 64.6 8.4" strokeWidth="0.9" />
    </>
  );
  return (
    <svg
      className={`flourish-divider ${className}`}
      viewBox="0 0 160 16"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {half}
      <g transform="translate(160 0) scale(-1 1)">{half}</g>
      <path d="M80 2.5 L84.5 8 L80 13.5 L75.5 8 Z" strokeWidth="0.9" fill="currentColor" fillOpacity="0.18" />
      <circle cx="80" cy="8" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SectionHeading({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <div className="section-heading">
      <h2 id={id}>{children}</h2>
      <FlourishDivider />
    </div>
  );
}

export function FlowerNode({ className = "" }: { className?: string }) {
  return (
    <svg className={`flower-node ${className}`} viewBox="0 0 32 32" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx="16"
          cy="8.6"
          rx="3.3"
          ry="6"
          transform={`rotate(${i * 45} 16 16)`}
          fill="var(--paper-light)"
          stroke="currentColor"
          strokeWidth="1"
        />
      ))}
      <circle cx="16" cy="16" r="3.2" fill="currentColor" />
    </svg>
  );
}

export function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21.5s-6.8-6.2-6.8-11.6a6.8 6.8 0 1 1 13.6 0c0 5.4-6.8 11.6-6.8 11.6Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="12" cy="9.9" r="2.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function GownIcon() {
  return (
    <svg className="attire-icon" viewBox="0 0 40 48" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M16 4 C16 8 17 11 15.5 14 M24 4 C24 8 23 11 24.5 14" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M15.5 14 C17.5 15.5 22.5 15.5 24.5 14 L23 20 C27 27 31 36 34 45 C26 47 14 47 6 45 C9 36 13 27 17 20 Z"
        strokeWidth="1.1"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path d="M17 20 C19 21 21 21 23 20" strokeWidth="0.9" />
      <path d="M20 21 C19 30 15 38 12 45.5 M20 21 C21 30 25 38 28 45.5" strokeWidth="0.6" strokeOpacity="0.6" />
    </svg>
  );
}

export function BowTieIcon() {
  return (
    <svg className="attire-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
      <path
        d="M20 21 L6 13 C4 18 4 30 6 35 L20 27 Z M28 21 L42 13 C44 18 44 30 42 35 L28 27 Z"
        strokeWidth="1.1"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <rect x="20" y="19.5" width="8" height="9" rx="2" strokeWidth="1.1" fill="currentColor" fillOpacity="0.2" />
      <path d="M10 18 C12 22 12 26 10 30 M38 18 C36 22 36 26 38 30" strokeWidth="0.7" strokeOpacity="0.6" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
   Gold wax seal with Arabic lettering
   -------------------------------------------------------------------------- */

function buildWaxRim(): string {
  const points: string[] = [];
  const steps = 96;
  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    // Irregular, organic wax edge rather than an even scallop
    const r =
      57.5 +
      1.7 * Math.sin(t * 7 + 0.3) +
      1.3 * Math.sin(t * 11 + 1.2) +
      1.1 * Math.cos(t * 4 + 0.4) +
      0.7 * Math.sin(t * 17 + 2.1);
    const x = 64 + r * Math.cos(t);
    const y = 64 + r * Math.sin(t);
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${points.join(" L")} Z`;
}

const WAX_RIM_PATH = buildWaxRim();

export function ArabicWaxSeal({ lines }: { lines: [string, string] }) {
  return (
    <div className="wax-seal" aria-hidden="true">
      <svg viewBox="0 0 128 128" fill="none">
        <defs>
          <radialGradient id="sealWax" cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#fbe7ad" />
            <stop offset="38%" stopColor="#d7ab55" />
            <stop offset="75%" stopColor="#a9772d" />
            <stop offset="100%" stopColor="#6e4613" />
          </radialGradient>
          <radialGradient id="sealWell" cx="60%" cy="66%" r="75%">
            <stop offset="0%" stopColor="#e9c372" />
            <stop offset="55%" stopColor="#c08d3b" />
            <stop offset="100%" stopColor="#8a5c1d" />
          </radialGradient>
        </defs>
        <path d={WAX_RIM_PATH} fill="url(#sealWax)" />
        <circle cx="64" cy="64" r="44" fill="url(#sealWell)" />
        <circle cx="64" cy="64" r="44" stroke="#5e3b0e" strokeOpacity="0.35" strokeWidth="1.4" />
        <circle cx="64" cy="64" r="39.5" stroke="#fff1c6" strokeOpacity="0.75" strokeWidth="1.1" />
        <circle cx="64" cy="64" r="36.5" stroke="#6f4712" strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="1.2 2.6" />
        <path d="M30 36 C40 22 58 18 70 20" stroke="#fff6d8" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div className="wax-seal-script">
        <span>{lines[0]}</span>
        <span className="wax-seal-and">و</span>
        <span>{lines[1]}</span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Moroccan arch frame
   -------------------------------------------------------------------------- */

const ARCH_OUTER =
  "M0 110 V100 C0 86 8 80 20 78 C26 77 30 72 32 66 C34 30 110 34 150 0 C190 34 266 30 268 66 C270 72 274 77 280 78 C292 80 300 86 300 100 V110";
const ARCH_INNER =
  "M7 110 V102 C7 91 13 86 23 85 C31 84 37 78 39 70 C41 40 112 42 150 9.5 C188 42 259 40 261 70 C263 78 269 84 277 85 C287 86 293 91 293 102 V110";

export function ArchFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="arch-frame">
      <svg className="arch-cap" viewBox="0 0 300 110" fill="none" aria-hidden="true">
        <path d={`${ARCH_OUTER} Z`} fill="var(--card-fill)" stroke="none" />
        <path d={ARCH_OUTER} stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <path
          d={ARCH_INNER}
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.8"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M150 18 L153.5 23 L150 28 L146.5 23 Z" fill="currentColor" fillOpacity="0.7" />
      </svg>
      <div className="arch-body">
        <div className="arch-content">{children}</div>
      </div>
    </div>
  );
}
