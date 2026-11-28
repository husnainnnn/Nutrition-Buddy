// App shell: providers and the onboarding gate.
// Client component — profile state lives in the browser (localStorage
// demo mode), so the static shell renders first and the gate runs after
// hydration. The gate must know the live base path, so it compares the
// normalised route (see lib/paths) — the same lesson as the dashboard's
// blank-page bug: never trust a bare pathname on GitHub Pages.

"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DataProvider, useData } from "@/lib/store";
import { normalizePathname } from "@/lib/paths";
import Nav from "./Nav";

const PUBLIC_PATHS = ["/onboarding", "/settings"];

function Gate({ children }: { children: ReactNode }) {
  const { state, ready } = useData();
  const router = useRouter();
  const pathname = usePathname();
  const path = normalizePathname(pathname);

  useEffect(() => {
    if (!ready) return;
    if (!state.profile.onboardingDone && path !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [ready, state.profile.onboardingDone, path, router]);

  if (!ready) {
    return <div className="py-16 text-center text-sm text-stone-500">Loading your buddy…</div>;
  }
  if (!state.profile.onboardingDone && path !== "/onboarding") return null;
  return <>{children}</>;
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <DataProvider>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Gate>{children}</Gate>
      </main>
      <footer className="border-t border-cream-200 py-4">
        <p className="mx-auto max-w-6xl px-4 text-xs text-stone-400">
          Nutrition Buddy — eat well, feel well. Your data stays in your browser.
        </p>
      </footer>
    </DataProvider>
  );
}

export { PUBLIC_PATHS };
