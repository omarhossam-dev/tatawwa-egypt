import { Suspense } from "react";
import { requireActivatedOrganizer } from "@/app/lib/session";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";
import NewEventFormClient from "./NewEventFormClient";

async function NewEventLoader() {
  const organizer = await requireActivatedOrganizer();

  const eventTypes = Object.entries(EVENT_TYPE_META).map(([key, meta]) => ({
    key,
    label: `${meta.emoji} ${meta.labelAr}`,
  }));

  const governorates = Object.entries(GOVERNORATE_META).map(([key, meta]) => ({
    key,
    label: meta.labelAr,
  }));

  return (
    <NewEventFormClient
      organizerName={organizer.name}
      eventTypes={eventTypes}
      governorates={governorates}
    />
  );
}

export default function NewEventPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-black text-zinc-900 dark:text-white">
        إضافة فرصة تطوعية جديدة 🌱
      </h1>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        املأ تفاصيل المبادرة وأضف صوراً للمكان قبل البدء لتوثيق الأثر لاحقاً.
      </p>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <NewEventLoader />
      </Suspense>
    </main>
  );
}