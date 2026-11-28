// Shared building blocks — plain solid colours, no gradients, no emoji.

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-cream-300 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="border-b border-cream-200 px-5 py-4">
      <h2 className="text-base font-semibold text-leaf-900">{title}</h2>
      {sub ? <p className="mt-0.5 text-sm text-stone-500">{sub}</p> : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-leaf-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-leaf-300 bg-white px-5 py-2.5 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-stone-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-stone-400">{hint}</span> : null}
    </label>
  );
}

export function TextInput({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-100 ${className}`}
      {...rest}
    />
  );
}

export function NumberInput({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <TextInput type="number" inputMode="decimal" className={className} {...rest} />
  );
}

export function Select({ className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none transition focus:border-leaf-500 focus:ring-2 focus:ring-leaf-100 ${className}`}
      {...rest}
    >
      {children}
    </select>
  );
}

/** A row of selectable option cards (radio-style). */
export function OptionCard({
  selected,
  onSelect,
  title,
  hint,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full rounded-xl border-2 px-4 py-3 text-left transition active:scale-[0.99] ${
        selected
          ? "border-leaf-600 bg-leaf-50"
          : "border-cream-300 bg-white hover:border-leaf-300"
      }`}
    >
      <span className={`block text-sm font-semibold ${selected ? "text-leaf-800" : "text-stone-700"}`}>
        {title}
      </span>
      {hint ? <span className="mt-0.5 block text-xs text-stone-500">{hint}</span> : null}
    </button>
  );
}

/** Dots + label showing wizard progress. */
export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${
            i === current ? "w-7 bg-leaf-600" : i < current ? "w-2 bg-leaf-300" : "w-2 bg-cream-300"
          }`}
        />
      ))}
      <span className="ml-2 text-xs font-medium text-stone-500">
        Step {current + 1} of {total}
      </span>
    </div>
  );
}
