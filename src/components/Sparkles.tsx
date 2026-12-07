import React from "react";

// Deterministic positions so server and client markup match.
const SPARKLES = Array.from({ length: 28 }, (_, i) => {
  const seed = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: `${(seed(1) * 100).toFixed(2)}%`,
    top: `${(seed(2) * 100).toFixed(2)}%`,
    size: Number((1.5 + seed(3) * 2.6).toFixed(2)),
    delay: `${(seed(4) * -14).toFixed(2)}s`,
    duration: `${(9 + seed(5) * 9).toFixed(2)}s`,
  };
});

/** Soft floating gold dust drifting over the invitation. */
export function Sparkles() {
  return (
    <div className="ambient-sparkles" aria-hidden="true">
      {SPARKLES.map((s, i) => (
        <span
          key={i}
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}
    </div>
  );
}
