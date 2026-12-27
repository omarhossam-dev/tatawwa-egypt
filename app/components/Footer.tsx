import { Link } from "next-view-transitions";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-9 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Link
            href="/"
            aria-label="تطوّع مصر - الصفحة الرئيسية"
            className="group flex items-center gap-3 self-center md:self-auto"
          >
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-700">
              <img
                src="/logo.png"
                alt="شعار تطوّع مصر"
                className="h-full w-full object-contain"
              />
            </div>
            <span>
              <span className="block text-base font-black text-zinc-900 dark:text-white">تطوّع مصر</span>
              <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">الخير أقرب لما نكون مع بعض</span>
            </span>
          </Link>

          <div className="flex flex-col items-center gap-3 text-sm sm:flex-row sm:gap-6">
            <a
              href="https://github.com/omarhossam-dev/tatawwa-egypt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 font-semibold text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-emerald-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-emerald-400"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.92.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3 0 4.29-2.61 5.23-5.1 5.51.4.35.76 1.03.76 2.08v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
              </svg>
              الكود المصدري
            </a>
            <a
              href="mailto:omarhossam50@proton.me"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 font-semibold text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-emerald-700 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-emerald-400"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              راسلنا عبر البريد
            </a>
          </div>
        </div>
        <div className="border-t border-zinc-100 px-4 py-4 text-center text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-500">
          © {new Date().getFullYear()} تطوّع مصر. صُنع بحب لخدمة المجتمع المصري 🇪🇬
        </div>
      </footer>
  )
}