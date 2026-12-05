# Nutrition Buddy

Your meal-nutrition buddy: snap a photo of your meal to track calories and
protein, get daily targets matched to your body and goal, and see an
end-of-day report on how you did.

## What it does

- **Onboarding wizard** — weight, height, age, gender, activity, goal and diet
  (veg / non-veg / desi / high-protein).
- **Nutrition engine** — BMR/TDEE plus daily calorie and protein targets from
  your profile.
- **Meal buddy** — diet-based meal ideas and which food gives how much protein.
- **Photo meal check** — upload a meal photo, get estimated calories, protein
  and macros plus a health verdict and a better alternative.
- **Daily log + end-of-day report** — log meals through the day, get totals
  against your targets and what to fix tomorrow.
- **Progress** — weight log, weekly charts, streaks and reminders.
- **Water tracking** — tap a droplet for every glass you drink, against your
  daily goal.
- **Favourites & recent foods** — star the foods you eat most, and foods from
  plates you saved show up first when you log.
- **Hunger & mood check-ins** — note how hungry you were and how you felt with
  each meal, and spot patterns in your log.

## How it works

- Any student can use it with their own data — your profile, meals and
  progress are yours.
- Works out of the box with zero setup: data lives in your browser
  (localStorage demo mode). Supabase Auth and cloud sync can be wired in
  later with the same data shape.
- Photo analysis works offline with a built-in estimate. If you have a
  third-party photo-analysis API key, you can paste it in Settings — it is
  stored only in your own browser, never in the repo.
- Light health-food theme (fresh greens on warm cream), with tasteful
  animations. No gradients, no glassmorphism, no emoji icons.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 and finish the 5-step onboarding.

## Build

```bash
npm run build
```

Static export (`output: "export"`). GitHub Pages deploys from `main` via
`.github/workflows/deploy.yml` — live at
https://husnainnnn.github.io/Nutrition-Buddy/.

## Daily build plan

One feature a day, Sat 28 Nov → Sat 5 Dec 2026. Stack: Next.js 16 +
TypeScript + Tailwind CSS 4.
