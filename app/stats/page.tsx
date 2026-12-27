import { Suspense } from "react";
import { Link } from "next-view-transitions";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";
import ImpactCharts, { type MonthlyStat } from "./ImpactCharts";

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

function firstImage(json: string | null): string | null {
  if (!json) return null;
  try {
    const arr = JSON.parse(json);
    return Array.isArray(arr) && typeof arr[0] === "string" ? arr[0] : null;
  } catch {
    return null;
  }
}

async function StatsContent() {
  const allUsers = await db
    .select({ id: user.id, isActivated: user.isActivated })
    .from(user);

  const allEvents = await db
    .select({
      id: events.id,
      title: events.title,
      date: events.date,
      createdAt: events.createdAt,
      isDone: events.isDone,
      attendanceCount: events.attendanceCount,
      beforeImages: events.beforeImages,
      afterImages: events.afterImages,
      afterNotes: events.afterNotes,
    })
    .from(events)
    .orderBy(desc(events.createdAt));

  const totalUsers = allUsers.length;
  const activeOrganizers = allUsers.filter((u) => u.isActivated).length;
  const finishedEvents = allEvents.filter((e) => e.isDone);
  const totalVolunteers = finishedEvents.reduce(
    (sum, ev) => sum + (ev.attendanceCount ?? 0),
    0
  );

  // Build monthly counts for the current calendar year
  const currentYear = new Date().getFullYear();
  const monthlyMap = ARABIC_MONTHS.map((month) => ({
    month,
    added: 0,
    finished: 0,
  }));

  for (const ev of allEvents) {
    const d = ev.createdAt instanceof Date ? ev.createdAt : new Date(ev.createdAt);
    if (d.getFullYear() === currentYear) {
      const mIdx = d.getMonth();
      monthlyMap[mIdx].added += 1;
      if (ev.isDone) {
        monthlyMap[mIdx].finished += 1;
      }
    }
  }

  const chartData: MonthlyStat[] = monthlyMap;

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            إجمالي المستخدمين
          </p>
          <p className="mt-2 text-3xl font-black text-zinc-900 dark:text-white">
            {totalUsers}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            المنظّمون المعتمدون
          </p>
          <p className="mt-2 text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {activeOrganizers}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            الفعاليات المنتهية والموثّقة
          </p>
          <p className="mt-2 text-3xl font-black text-teal-600 dark:text-teal-400">
            {finishedEvents.length}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            إجمالي المتطوعين المشاركين
          </p>
          <p className="mt-2 text-3xl font-black text-zinc-900 dark:text-white">
            {totalVolunteers}
          </p>
        </div>
      </div>

      {/* Monthly Chart */}
      <ImpactCharts data={chartData} />

      {/* Proof Before / After */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">
          أثر حقيقي: قبل وبعد التطوع 📸
        </h2>

        {finishedEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
            لم يتم توثيق فعاليات منتهية بعد.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {finishedEvents.map((ev) => {
              const before = firstImage(ev.beforeImages);
              const after = firstImage(ev.afterImages);
              return (
                <Link
                  key={ev.id}
                  href={`/events/${ev.id}`}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="font-bold text-zinc-900 dark:text-white">
                      {ev.title}
                    </h3>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {ev.attendanceCount ?? 0} متطوع
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="mb-1 block text-[11px] font-bold text-zinc-500">
                        قبل
                      </span>
                      {before ? (
                        <img
                          src={before}
                          alt={`قبل - ${ev.title}`}
                          className="h-36 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center rounded-xl bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-800">
                          لا توجد صورة
                        </div>
                      )}
                    </div>

                    <div>
                      <span className="mb-1 block text-[11px] font-bold text-teal-600 dark:text-teal-400">
                        بعد
                      </span>
                      {after ? (
                        <img
                          src={after}
                          alt={`بعد - ${ev.title}`}
                          className="h-36 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center rounded-xl bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-800">
                          لا توجد صورة
                        </div>
                      )}
                    </div>
                  </div>

                  {ev.afterNotes && (
                    <p className="mt-3 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                      {ev.afterNotes}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function StatsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white sm:text-3xl">
          إحصائيات الأثر التطوعي 📊
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          أرقام حقيقية وموثّقة بالصور من المبادرات التطوعية على أرض الواقع.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <StatsContent />
      </Suspense>
    </main>
  );
}