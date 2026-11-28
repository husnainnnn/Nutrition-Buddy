// Meals — diet-based meal suggestions. Lands Mon 30 Nov.

import Link from "next/link";
import { Card } from "@/components/ui";
import { BowlIcon } from "@/components/icons";

export default function MealsPage() {
  return (
    <div className="mx-auto max-w-xl animate-fade-up">
      <Card className="p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
          <BowlIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-leaf-900">Meal buddy is on its way</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
          Diet-based meal ideas land here on <strong className="text-stone-700">Mon 30 Nov</strong> —
          what to eat for your diet, and which food gives you how much protein.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-700"
        >
          Back to Today
        </Link>
      </Card>
    </div>
  );
}
