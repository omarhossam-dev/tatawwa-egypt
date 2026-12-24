"use server";

import { db } from "../db";
import { events } from "../db/schema";
import { requireActivatedOrganizer } from "../lib/session";

type CreateEventInput = {
  title: string;
  description: string;
  type: string;
  customType?: string;
  governorate: string;
  location: string;
  date: string;
  time: string;
  essentials?: string;
  maxNum: number | null;
  beforeImages: string[]; // Array of ImageKit URLs (max 3)
}

export async function createEvent(input: CreateEventInput) {
  const organizer = await requireActivatedOrganizer();

  const title = input.title.trim();
  const description = input.description.trim();
  const location = input.location.trim();
  const date = input.date.trim();
  const time = input.time.trim();

  if (!title || !description || !input.type || !input.governorate || !location || !date || !time) {
    return { ok: false, error: "يرجى ملء جميع الحقول المطلوبة." };
  }

  // Safety check: keep max 3 URLs
  const safeBeforeImages = input.beforeImages.slice(0, 3);

  type NewEventInsert = typeof events.$inferInsert;

  const [created] = await db
    .insert(events)
    .values({
      organizerId: organizer.id,
      title,
      description,
      type: input.type as NewEventInsert["type"],
      customType: input.type === "other" ? input.customType?.trim() || null : null,
      governorate: input.governorate as NewEventInsert["governorate"],
      location,
      date,
      time,
      essentials: input.essentials?.trim() || null,
      maxNum: input.maxNum && input.maxNum > 0 ? input.maxNum : null,
      beforeImages: JSON.stringify(safeBeforeImages),
      afterImages: "[]",
      isDone: false,
      attendanceCount: null,
    })
    .returning({ id: events.id });
  
  return { ok: true, id: created.id };
}