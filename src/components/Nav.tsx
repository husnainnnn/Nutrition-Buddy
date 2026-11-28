// Top navigation — desktop row, hamburger menu on small screens.

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { normalizePathname } from "@/lib/paths";
import {
  BowlIcon,
  ChartIcon,
  HomeIcon,
  LeafIcon,
  LogIcon,
  SettingsIcon,
} from "./icons";

const LINKS = [
  { href: "/", label: "Today", icon: HomeIcon },
  { href: "/meals", label: "Meals", icon: BowlIcon },
  { href: "/log", label: "Daily Log", icon: LogIcon },
  { href: "/progress", label: "Progress", icon: ChartIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export default function Nav() {
  const pathname = usePathname();
  const path = normalizePathname(pathname);
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur-none">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-leaf-600 text-white">
            <LeafIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-leaf-900">
            Nutrition Buddy
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-leaf-100 text-leaf-800"
                    : "text-stone-600 hover:bg-cream-200 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="rounded-lg border border-cream-300 bg-white p-2 text-stone-700 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open ? (
        <nav className="border-t border-cream-200 px-4 py-2 md:hidden animate-fade-in" aria-label="Mobile">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`mb-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active ? "bg-leaf-100 text-leaf-800" : "text-stone-600 hover:bg-cream-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
}
