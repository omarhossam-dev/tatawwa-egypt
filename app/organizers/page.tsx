import { Suspense } from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";

const BOT_USERNAME =
  process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "TatawwaEgyptBot";

// Helper to format the join date cleanly in Arabic
function formatJoinDate(date: Date | number | string | null) {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

async function OrganizersGrid() {
  // 1. Fetch ONLY activated organizers + count how many events each has created
  const organizers = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
      createdAt: user.createdAt,
      eventsCount: sql<number>`count(${events.id})`,
    })
    .from(user)
    // leftJoin keeps organizers even if they haven't posted an event yet (count = 0)
    .leftJoin(events, eq(events.organizerId, user.id))
    .where(eq(user.isActivated, true))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt));

  if (organizers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
        <p className="text-base font-bold text-zinc-700 dark:text-zinc-300">
          لا يوجد منظمون موثّقون حالياً.
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          هل لديك مبادرة تطوعية؟{" "}
          <Link
            href="/signup"
            className="font-semibold text-emerald-600 underline dark:text-emerald-400"
          >
            سجّل حسابك الآن
          </Link>{" "}
          ليتم مراجعته وتفعيله.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {organizers.map((org) => {
        // Deep link passes `org_<id>` to your Telegram bot on /start
        const telegramFollowUrl = `https://t.me/${BOT_USERNAME}?start=org_${encodeURIComponent(
          org.id
        )}`;

        return (
          <div
            key={org.id}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-600"
          >
            {/* Clickable area -> moves to /profile/[id] */}
            <Link href={`/profile/${org.id}`} className="group block">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={org.image || "/logo.png"}
                  alt={org.name}
                  className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-emerald-500/30"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-lg font-extrabold text-zinc-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                      {org.name}
                    </h2>
                    <span
                      title="منظّم موثّق ومعتمد"
                      className="shrink-0 text-sm"
                    >
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    انضم في: {formatJoinDate(org.createdAt)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs dark:bg-zinc-950">
                <span className="font-semibold text-zinc-600 dark:text-zinc-400">
                  عدد الفعاليات المنشورة
                </span>
                <span className="rounded-full text-center bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {Number(org.eventsCount)} فعالية
                </span>
              </div>
            </Link>

            {/* Actions Row */}
            <div className="mt-4 grid grid-cols-1 sm:flex items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <Link
                href={`/profile/${org.id}`}
                className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-center text-xs font-bold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                عرض الملف الشخصي
              </Link>

              <a
                href={telegramFollowUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-center gap-2 items-center rounded-xl bg-sky-500 px-3 py-2 text-center text-xs font-bold text-white transition hover:bg-sky-600"
              >
                متابعة (تيليجرام)
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 256 256"><path d="M228.88,26.19a9,9,0,0,0-9.16-1.57L17.06,103.93a14.22,14.22,0,0,0,2.43,27.21L72,141.45V200a15.92,15.92,0,0,0,10,14.83,15.91,15.91,0,0,0,17.51-3.73l25.32-26.26L165,220a15.88,15.88,0,0,0,10.51,4,16.3,16.3,0,0,0,5-.79,15.85,15.85,0,0,0,10.67-11.63L231.77,35A9,9,0,0,0,228.88,26.19Zm-61.14,36L78.15,126.35l-49.6-9.73ZM88,200V152.52l24.79,21.74Zm87.53,8L92.85,135.5l119-85.29Z"></path></svg>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrganizersSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="h-48 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        />
      ))}
    </div>
  );
}

export default function OrganizersPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white sm:text-3xl">
          المنظمون الموثّقون 🛡️
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          تصفح جميع المبادرات والمنظمين المعتمدين في تطوّع مصر، وتابع تحديثاتهم
          الجديدة مجاناً عبر بوت تيليجرام.
        </p>
      </div>

      <Suspense fallback={<OrganizersSkeleton />}>
        <OrganizersGrid />
      </Suspense>
    </main>
  );
}