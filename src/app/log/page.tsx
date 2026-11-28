// Daily Log — meal photo upload + analysis (Tue 1 Dec) and the end-of-day
// report (Wed 2 Dec). Both land here.

import Link from "next/link";
import { Card } from "@/components/ui";
import { CameraIcon } from "@/components/icons";

export default function LogPage() {
  return (
    <div className="mx-auto max-w-xl animate-fade-up">
      <Card className="p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
          <CameraIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-leaf-900">Daily log is on its way</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
          Snap a photo of your meal and get calories, macros and a health verdict on{" "}
          <strong className="text-stone-700">Tue 1 Dec</strong>. The end-of-day report follows on{" "}
          <strong className="text-stone-700">Wed 2 Dec</strong>.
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
