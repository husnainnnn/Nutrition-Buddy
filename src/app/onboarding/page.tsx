// Onboarding wizard — 5 steps, saved to the local profile at the end.
// Step 1: about you (name, age, gender)
// Step 2: your body (weight, height)
// Step 3: how active you are
// Step 4: your goal
// Step 5: how you eat (diet preference)

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useData } from "@/lib/store";
import {
  ACTIVITY_OPTIONS,
  DIET_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  defaultProfile,
  profileComplete,
  type ActivityLevel,
  type Diet,
  type Gender,
  type Goal,
  type Profile,
} from "@/lib/types";
import { Field, GhostButton, NumberInput, OptionCard, PrimaryButton, StepDots, TextInput } from "@/components/ui";

const TOTAL_STEPS = 5;

export default function OnboardingPage() {
  const { state, setProfile, loadDemoData } = useData();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Profile>(() =>
    state.profile.onboardingDone ? { ...state.profile, onboardingDone: false } : defaultProfile()
  );
  const [error, setError] = useState("");

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setError("");
  };

  const canNext = (): boolean => {
    if (step === 0) return draft.name.trim().length > 0 && draft.age !== null && draft.age > 0 && draft.age < 120;
    if (step === 1) return draft.weightKg !== null && draft.weightKg > 20 && draft.weightKg < 400 && draft.heightCm !== null && draft.heightCm > 100 && draft.heightCm < 250;
    return true;
  };

  const next = () => {
    if (!canNext()) {
      setError(step === 0 ? "Please add your name and a valid age." : "Please add a valid weight and height.");
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  };

  const finish = () => {
    const done: Profile = { ...draft, onboardingDone: true };
    if (!profileComplete(done)) {
      setError("Something is missing — please go back and fill in every step.");
      return;
    }
    setProfile(done);
    router.replace("/");
  };

  const stepTitles = [
    "Let's meet you",
    "Your body",
    "How active are you?",
    "What is your goal?",
    "How do you eat?",
  ];

  return (
    <div className="mx-auto max-w-xl animate-fade-up">
      <h1 className="text-2xl font-bold tracking-tight text-leaf-900">Welcome to Nutrition Buddy</h1>
      <p className="mt-1 text-sm text-stone-500">
        Five quick steps and your buddy will know exactly what your body needs.
      </p>

      <div className="mt-6">
        <StepDots total={TOTAL_STEPS} current={step} />
      </div>

      <div key={step} className="animate-slide-in mt-6 rounded-2xl border border-cream-300 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-leaf-900">{stepTitles[step]}</h2>

        {step === 0 ? (
          <div className="mt-4 space-y-4">
            <Field label="What should we call you?">
              <TextInput
                value={draft.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Husnain"
                autoFocus
              />
            </Field>
            <Field label="Age" hint="In years">
              <NumberInput
                value={draft.age ?? ""}
                onChange={(e) => set("age", e.target.value === "" ? null : Number(e.target.value))}
                placeholder="21"
                min={1}
                max={120}
              />
            </Field>
            <Field label="Gender">
              <div className="grid grid-cols-3 gap-2">
                {GENDER_OPTIONS.map((g: { value: Gender; label: string }) => (
                  <OptionCard
                    key={g.value}
                    selected={draft.gender === g.value}
                    onSelect={() => set("gender", g.value)}
                    title={g.label}
                  />
                ))}
              </div>
            </Field>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="mt-4 space-y-4">
            <Field label="Weight" hint="In kilograms">
              <NumberInput
                value={draft.weightKg ?? ""}
                onChange={(e) => set("weightKg", e.target.value === "" ? null : Number(e.target.value))}
                placeholder="62"
                min={20}
                max={400}
                step="0.1"
                autoFocus
              />
            </Field>
            <Field label="Height" hint="In centimetres">
              <NumberInput
                value={draft.heightCm ?? ""}
                onChange={(e) => set("heightCm", e.target.value === "" ? null : Number(e.target.value))}
                placeholder="170"
                min={100}
                max={250}
                step="0.1"
              />
            </Field>
            <p className="rounded-xl bg-leaf-50 px-3.5 py-2.5 text-xs leading-relaxed text-leaf-800">
              This stays on your device. Your buddy uses it only to work out your daily calorie and
              protein targets.
            </p>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="mt-4 grid gap-2">
            {ACTIVITY_OPTIONS.map((a: { value: ActivityLevel; label: string; hint: string }) => (
              <OptionCard
                key={a.value}
                selected={draft.activity === a.value}
                onSelect={() => set("activity", a.value)}
                title={a.label}
                hint={a.hint}
              />
            ))}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {GOAL_OPTIONS.map((g: { value: Goal; label: string; hint: string }) => (
              <OptionCard
                key={g.value}
                selected={draft.goal === g.value}
                onSelect={() => set("goal", g.value)}
                title={g.label}
                hint={g.hint}
              />
            ))}
          </div>
        ) : null}

        {step === 4 ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {DIET_OPTIONS.map((d: { value: Diet; label: string; hint: string }) => (
              <OptionCard
                key={d.value}
                selected={draft.diet === d.value}
                onSelect={() => set("diet", d.value)}
                title={d.label}
                hint={d.hint}
              />
            ))}
            <p className="text-xs leading-relaxed text-stone-500 sm:col-span-2">
              Pick the way you actually eat — your meal ideas and protein suggestions will follow
              this, whether it is daal-roti or grilled chicken.
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 animate-fade-in">{error}</p>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3">
          {step > 0 ? (
            <GhostButton onClick={() => { setError(""); setStep((s) => s - 1); }}>Back</GhostButton>
          ) : (
            <GhostButton onClick={() => { loadDemoData(); router.replace("/"); }}>
              Try the demo instead
            </GhostButton>
          )}
          {step < TOTAL_STEPS - 1 ? (
            <PrimaryButton onClick={next} disabled={!canNext()}>
              Continue
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={finish}>Start my buddy</PrimaryButton>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-stone-400">
        No account needed. Your answers are saved in this browser only.
      </p>
    </div>
  );
}
