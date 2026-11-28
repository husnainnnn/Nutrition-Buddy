// Progress — weight log, weekly charts, streaks, reminders. Lands Thu 3 Dec.

import Link from "next/link";
import { Card } from "@/components/ui";
import { ChartIcon } from "@/components/icons";

export default function ProgressPage() {
  return (
    <div className="mx-auto max-w-xl animate-fade-up">
      <Card className="p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
          <ChartIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-leaf-900">Progress is on its way</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
          Weight log, weekly charts, streaks and reminders land here on{" "}
          <strong className="text-stone-700">Thu 3 Dec</strong>.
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
