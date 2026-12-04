// Animated progress ring + count-up numbers for the targets dashboard.
// Pure SVG and CSS transitions — no gradients, no emoji. The ring sweeps
// in on mount (see .ring-sweep in globals.css) and honours reduced motion.

"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Counts from 0 up to `target` once on mount. Returns the target at once
 *  when the user prefers reduced motion. */
export function useCountUp(target: number, durationMs = 900): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Defer the setState out of the effect body (react-hooks rule).
      const id = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return value;
}

export function ProgressRing({
  fraction,
  size = 150,
  stroke = 11,
  trackClassName = "stroke-cream-200",
  fillClassName = "stroke-leaf-600",
  children,
  label,
}: {
  /** 0..1 of the ring that is filled. */
  fraction: number;
  size?: number;
  stroke?: number;
  trackClassName?: string;
  fillClassName?: string;
  children: ReactNode;
  label: string;
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(1, fraction))));
    return () => cancelAnimationFrame(id);
  }, [fraction]);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className={trackClassName}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={`ring-sweep ${fillClassName}`}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}
