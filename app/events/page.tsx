import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";
import EventsFilterClient from "./EventsFilterClient";

async function EventsFeed() {
  // Fetch ONLY active events (exclude already completed ones: isDone = false)
  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      description: events.description,
      type: events.type,
      customType: events.customType,
      governorate: events.governorate,
      date: events.date,
      beforeImages: events.beforeImages,
      organizerName: user.name,
      organizerImage: user.image,
    })
    .from(events)
    .innerJoin(user, eq(events.organizerId, user.id))
    .where(eq(events.isDone, false))
    .orderBy(desc(events.createdAt));

  const governorates = Object.entries(GOVERNORATE_META).map(([key, meta]) => ({
    key,
    label: meta.labelAr,
  }));

  const eventTypes = Object.entries(EVENT_TYPE_META).map(([key, meta]) => ({
    key,
    label: `${meta.emoji} ${meta.labelAr}`,
  }));

  return (
    <EventsFilterClient
      eventsList={rows}
      governorates={governorates}
      eventTypes={eventTypes}
    />
  );
}

function EventsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800"
          />
        ))}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white sm:text-3xl">
          الفرص التطوعية المتاحة 🌱
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
          استكشف المبادرات التطوعية الجارية في مصر، وفلتر حسب محافظتك واهتمامك.
        </p>
      </div>

      <Suspense fallback={<EventsSkeleton />}>
        <EventsFeed />
      </Suspense>
    </main>
  );
}