"use client";

import { useMemo, useState } from "react";
import EventCard, { type EventCardData } from "@/app/components/EventCard";

type Option = { key: string; label: string };

export default function EventsFilterClient({
  eventsList,
  governorates,
  eventTypes,
}: {
  eventsList: EventCardData[];
  governorates: Option[];
  eventTypes: Option[];
}) {
  const [search, setSearch] = useState("");
  const [selectedGov, setSelectedGov] = useState("");
  const [selectedType, setSelectedType] = useState("");

  // Re-compute filtered events whenever any filter changes
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eventsList.filter((ev) => {
      if (selectedGov && ev.governorate !== selectedGov) return false;
      if (selectedType && ev.type !== selectedType) return false;
      if (
        q &&
        !ev.title.toLowerCase().includes(q) &&
        !ev.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [eventsList, search, selectedGov, selectedType]);

  const hasFilters = Boolean(search || selectedGov || selectedType);

  const controlClass =
    "w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن فعالية..."
          className={controlClass}
        />

        <select
          value={selectedGov}
          onChange={(e) => setSelectedGov(e.target.value)}
          className={controlClass}
        >
          <option value="">كل المحافظات</option>
          {governorates.map((g) => (
            <option key={g.key} value={g.key}>
              {g.label}
            </option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className={controlClass}
        >
          <option value="">كل الأنواع</option>
          {eventTypes.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Results count + Clear button */}
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>عرض {filtered.length} فرصة تطوعية متاحة</span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedGov("");
              setSelectedType("");
            }}
            className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            مسح الفلاتر
          </button>
        )}
      </div>

      {/* Events Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-base font-bold text-zinc-700 dark:text-zinc-300">
            لا توجد فعاليات مطابقة لبحثك حالياً.
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            جرّب اختيار محافظة أو نوع تطوع مختلف.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
}