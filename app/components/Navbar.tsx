"use client";

import { Suspense, useState, useEffect } from "react";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/events", label: "فرص التطوع" },
  { href: "/organizers", label: "المنظمون المعتمدون" },
  { href: "/stats", label: "إحصائيات" },
];

const GITHUB_REPO_URL = "https://github.com/omarhossam-dev/tatawwa-egypt";

function DesktopNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`transition ${
              isActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-zinc-600 hover:text-emerald-600 dark:text-zinc-300 dark:hover:text-emerald-400"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
              isActive
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setIsDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md transition-colors dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          {/* Brand + Logo */}
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-700">
              <img
                src="/logo.png"
                alt="شعار تطوّع مصر"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
              تطوّع{" "}
              <span className="text-emerald-600 dark:text-emerald-400">مصر</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <Suspense
            fallback={
              <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-zinc-600 transition hover:text-emerald-600 dark:text-zinc-300 dark:hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            }
          >
            <DesktopNavLinks />
          </Suspense>

          {/* Desktop Actions: GitHub + Theme + Profile */}
          <div className="hidden items-center gap-3 md:flex">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="مستودع المشروع على GitHub"
              title="الكود المصدري على GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <GitHubIcon className="h-5 w-5" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل الوضع الليلي"
              title={isDark ? "الوضع النهاري" : "الوضع الليلي"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {isDark ? "☀️" : "🌙"}
            </button>

            <Link
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              href="/profile"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill={isDark ? "white" : "black"}
                width="22"
                height="22"
                viewBox="0 0 256 256"
              >
                <path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"></path>
              </svg>
            </Link>
          </div>

          {/* Mobile Burger Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="فتح القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 md:hidden"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Side Menu Drawer (RTL) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
          />

          {/* Side Panel */}
          <aside className="fixed inset-y-0 right-0 flex w-72 max-w-[82vw] flex-col justify-between border-l border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 ring-1 ring-zinc-200 dark:ring-zinc-700">
                    <img
                      src="/logo.png"
                      alt="شعار تطوّع مصر"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                    تطوّع{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      مصر
                    </span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Drawer Navigation Links */}
              <nav className="mt-5 flex flex-col gap-1.5">
                <Suspense
                  fallback={
                    <>
                      {NAV_LINKS.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className="rounded-xl px-3.5 py-2.5 text-sm font-bold text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </>
                  }
                >
                  <MobileNavLinks onNavigate={() => setMenuOpen(false)} />
                </Suspense>

                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-center text-sm font-bold text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span className="text-center">المشروع على GitHub</span>
                </a>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="تبديل الوضع الليلي"
                  title={isDark ? "الوضع النهاري" : "الوضع الليلي"}
                  className="flex h-10 w-full items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {isDark ? "☀️" : "🌙"}
                </button>

                <Link
                  className="flex h-10 w-full items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  href="/profile"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill={isDark ? "white" : "black"}
                    width="22"
                    height="22"
                    viewBox="0 0 256 256"
                  >
                    <path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"></path>
                  </svg>
                </Link>
              </nav>
            </div>

            {/* Drawer Bottom Login Button */}
            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="block w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                تسجيل الدخول
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}