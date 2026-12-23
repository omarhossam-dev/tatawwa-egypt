import { Link } from "next-view-transitions";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-10">
        <p className="text-6xl font-black text-emerald-600 dark:text-emerald-400">
          404
        </p>
        <h1 className="mt-3 text-2xl font-extrabold text-zinc-900 dark:text-white">
          الصفحة غير موجودة
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          يبدو أن الرابط الذي فتحته غير متاح أو تم نقله. عد إلى الصفحة الرئيسية أو استكشف الفرص التطوعية.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            العودة للرئيسية
          </Link>
          <Link
            href="/events"
            className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            تصفح الفرص
          </Link>
        </div>
      </div>
    </main>
  );
}