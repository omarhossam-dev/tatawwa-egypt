import { Suspense } from "react";
import { Link } from "next-view-transitions";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";
import { getCurrentUser } from "@/app/lib/session";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";
import OwnerEventControls from "./OwnerEventControls";

export const instant = false;

function parseImages(json: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((u) => typeof u === "string") : [];
  } catch {
    return [];
  }
}

async function EventDetailBody({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const currentUser = await getCurrentUser();

  const rows = await db
    .select({
      event: events,
      organizerId: user.id,
      organizerName: user.name,
      organizerImage: user.image,
      organizerActivated: user.isActivated,
      whatsapp: user.whatsappNumber,
      telegram: user.telegramNumber,
    })
    .from(events)
    .innerJoin(user, eq(events.organizerId, user.id))
    .where(eq(events.id, id))
    .limit(1);

  if (rows.length === 0) {
    notFound();
  }

  const {
    event,
    organizerId,
    organizerName,
    organizerImage,
    organizerActivated,
    whatsapp,
    telegram,
  } = rows[0];

  const isOwner =
    Boolean(currentUser) &&
    currentUser!.id === organizerId &&
    Boolean((currentUser as { isActivated?: boolean }).isActivated);

  const typeMeta = EVENT_TYPE_META[event.type];
  const govMeta = GOVERNORATE_META[event.governorate];
  const beforeImgs = parseImages(event.beforeImages);
  const afterImgs = parseImages(event.afterImages);
  const telegramEventUrl = "#";

  const to12Hour = (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12; // 0 -> 12
    return `${h12}:${String(minute).padStart(2, "0")} ${suffix}`;
  };

  return (
    <Suspense fallback={
      <div className="h-64 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    }>
      <div className="space-y-6">
        {isOwner && (
          <OwnerEventControls
            event={{
              id: event.id,
              title: event.title,
              description: event.description,
              date: event.date,
              time: event.time,
              location: event.location,
              essentials: event.essentials,
              maxNum: event.maxNum,
              isDone: event.isDone,
            }}
          />
        )}

        <article className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {typeMeta.emoji}{" "}
                {event.type === "other" && event.customType
                  ? event.customType
                  : typeMeta.labelAr}
              </span>
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                📍 {govMeta.labelAr}
              </span>
              <strong className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                📅 {event.date} • ⏰ {to12Hour(event.time)}
              </strong>
              {event.isDone && (
                <span className="rounded-full bg-teal-100 px-3 py-1 font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                  ✅ تمت الفعالية
                </span>
              )}
            </div>
            
            <a
                  href={telegramEventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-center gap-2 items-center rounded-xl bg-sky-500 px-3 py-2 text-center text-xs font-bold text-white transition hover:bg-sky-600"
                >
                  متابعة (تيليجرام)
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 256 256"><path d="M228.88,26.19a9,9,0,0,0-9.16-1.57L17.06,103.93a14.22,14.22,0,0,0,2.43,27.21L72,141.45V200a15.92,15.92,0,0,0,10,14.83,15.91,15.91,0,0,0,17.51-3.73l25.32-26.26L165,220a15.88,15.88,0,0,0,10.51,4,16.3,16.3,0,0,0,5-.79,15.85,15.85,0,0,0,10.67-11.63L231.77,35A9,9,0,0,0,228.88,26.19Zm-61.14,36L78.15,126.35l-49.6-9.73ZM88,200V152.52l24.79,21.74Zm87.53,8L92.85,135.5l119-85.29Z"></path></svg>
            </a>
          </div>

          <h1 className="text-2xl font-black text-zinc-900 dark:text-white sm:text-3xl">
            {event.title}
          </h1>

          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
            {event.description}
          </p>

          {/* Details Grid */}
          <div className="grid gap-4 rounded-xl bg-zinc-50 p-4 text-sm dark:bg-zinc-950 sm:grid-cols-3">
            <div>
              <span className="font-bold text-zinc-900 dark:text-white">📌 المكان:</span>{" "}
              <strong className="text-zinc-600 dark:text-zinc-400">{event.location}</strong>
            </div>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white">👥 العدد الأقصى:</span>{" "}
              <span className="text-zinc-600 dark:text-zinc-400">
                {event.maxNum ? `${event.maxNum} متطوع` : "مفتوح للجميع"}
              </span>
            </div>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white">🎒 المستلزمات:</span>{" "}
              <span className="text-zinc-600 dark:text-zinc-400">
                {event.essentials || "لا توجد مستلزمات خاصة"}
              </span>
            </div>
          </div>

          {/* Before Images */}
          {beforeImgs.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                صور قبل التطوع
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {beforeImgs.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`قبل التطوع ${i + 1}`}
                    className="h-48 w-full rounded-xl object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
                  />
                ))}
              </div>
            </div>
          )}

          {/* After Completion Proof */}
          {event.isDone && (
            <div className="space-y-4 rounded-2xl border border-teal-200 bg-teal-50/50 p-5 dark:border-teal-900/50 dark:bg-teal-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-teal-900 dark:text-teal-200">
                  توثيق الأثر بعد التطوع 🌟
                </h2>
                <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                  عدد الحضور: {event.attendanceCount ?? 0} متطوع
                </span>
              </div>

              {event.afterNotes && (
                <p className="whitespace-pre-line text-sm text-teal-900/90 dark:text-teal-100/90">
                  {event.afterNotes}
                </p>
              )}

              {afterImgs.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {afterImgs.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`بعد التطوع ${i + 1}`}
                      className="h-48 w-full rounded-xl object-cover ring-1 ring-teal-200 dark:ring-teal-800"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Organizer Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <Link href={`/profile/${organizerId}`} className="group flex items-center gap-3">
              <img
                src={organizerImage || "/logo.png"}
                alt={organizerName}
                className="h-12 w-12 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
              />
              <div>
                <div className="font-bold text-zinc-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                  {organizerName} {organizerActivated ? "🛡️" : ""}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  عرض ملف المنظّم وجميع فعالياته ←
                </div>
              </div>
            </Link>

            <div className="flex flex-wrap gap-2 text-xs">
              {whatsapp && (
                <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" dir="ltr">
                  WhatsApp: {whatsapp}
                </span>
              )}
              {telegram && (
                <span className="rounded-lg bg-sky-50 px-3 py-1.5 font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" dir="ltr">
                  Telegram: {telegram}
                </span>
              )}
            </div>
          </div>
        </article>
      </div>
    </Suspense>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-4">
        <Link
          href="/events"
          className="text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          ← العودة إلى الفرص التطوعية
        </Link>
      </div>

      <Suspense
        fallback={<div className="h-72 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />}
      >
        <EventDetailBody paramsPromise={params} />
      </Suspense>
    </main>
  );
}