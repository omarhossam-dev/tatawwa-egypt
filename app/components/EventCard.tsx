import { Link } from "next-view-transitions";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";

export type EventCardData = {
  id: string;
  title: string;
  description: string;
  type: keyof typeof EVENT_TYPE_META;
  customType?: string | null;
  governorate: keyof typeof GOVERNORATE_META;
  date: string;
  beforeImages: string | null; // JSON array string from SQLite
  organizerName?: string | null;
  organizerImage?: string | null;
};

// Safely extract the first image URL from the JSON string
function getCoverImage(beforeImages: string | null): string | null {
  if (!beforeImages) return null;
  try {
    const parsed = JSON.parse(beforeImages);
    if (Array.isArray(parsed) && typeof parsed[0] === "string" && parsed[0]) {
      return parsed[0];
    }
  } catch {
    return null;
  }
  return null;
}

export default function EventCard({ event }: { event: EventCardData }) {
  const typeMeta = EVENT_TYPE_META[event.type];
  const govMeta = GOVERNORATE_META[event.governorate];
  const coverUrl = getCoverImage(event.beforeImages);

  return (
    <Link
      href={`/events/${event.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-600"
    >
      {/* Colored top strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-emerald-600 dark:to-teal-700" />

      {/* Cover image (first Before image) */}
      <div className="relative h-44 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 text-3xl dark:from-emerald-950/60 dark:to-teal-950/60">
            {typeMeta.emoji}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Organizer row (shown on /events) */}
        {event.organizerName && (
          <div className="mb-3 flex items-center gap-2">
            <img
              src={event.organizerImage || "/logo.png"}
              alt={event.organizerName}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
            />
            <span className="truncate text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {event.organizerName}
            </span>
          </div>
        )}

        {/* Type + governorate badges */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span>{typeMeta.emoji}</span>
            <span>
              {event.type === "other" && event.customType
                ? event.customType
                : typeMeta.labelAr}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            📍 {govMeta.labelAr}
          </span>
        </div>

        {/* Title */}
        <h3 className="line-clamp-2 font-bold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
          {event.title}
        </h3>

        {/* Description */}
        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {event.description}
        </p>

        {/* Footer: date + CTA */}
        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            📅 {event.date}
          </span>
          <span className="text-xs font-bold text-emerald-600 transition-opacity group-hover:opacity-100 sm:opacity-0 dark:text-emerald-400">
            عرض التفاصيل ←
          </span>
        </div>
      </div>
    </Link>
  );
}