"use server";

import { db } from "../db";
import { events } from "../db/schema";
import { requireActivatedOrganizer } from "../lib/session";
import { and, eq } from "drizzle-orm";
import { notifySubscribers } from "@/app/lib/telegram";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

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

//////////////////////////////////
//******** Complete Event *******/
//////////////////////////////////
export async function completeEvent(input: {
  eventId: string;
  attendanceCount: number;
  afterImages: string[];
  afterNotes?: string;
}) {
  const organizer = await requireActivatedOrganizer();

  // Check that the event exists and belongs to this organizer
  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.id, input.eventId))
    .limit(1);

  if (!existing) {
    return { ok: false, error: "الفعالية غير موجودة." };
  }
  if (existing.organizerId !== organizer.id) {
    return { ok: false, error: "غير مصرح لك بتعديل هذه الفعالية." };
  }
  if (input.attendanceCount < 0) {
    return { ok: false, error: "عدد الحضور غير صحيح." };
  }

  await db
    .update(events)
    .set({
      isDone: true,
      attendanceCount: input.attendanceCount,
      afterImages: JSON.stringify(input.afterImages.slice(0, 6)),
      afterNotes: input.afterNotes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(events.id, input.eventId), eq(events.organizerId, organizer.id))
    );

  // Notify Telegram followers of this event
  await notifySubscribers({
    targetType: "event",
    targetId: input.eventId,
    message: `✅ <b>تم إتمام الفعالية:</b> ${existing.title}\n👥 عدد المتطوعين: ${input.attendanceCount}\n🔗 التفاصيل والصور بعد التطوع:\n${SITE_URL}/events/${input.eventId}`,
  });

  return { ok: true };
}

///////////////////////////////
//******* UPDATE Event *******/
///////////////////////////////
export async function updateEvent(input: {
  eventId: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  essentials?: string;
  maxNum: number | null;
}) {
  const organizer = await requireActivatedOrganizer();

  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.id, input.eventId))
    .limit(1);

  if (!existing) {
    return { ok: false, error: "الفعالية غير موجودة." };
  }
  if (existing.organizerId !== organizer.id) {
    return { ok: false, error: "غير مصرح لك بتعديل هذه الفعالية." };
  }

  await db
    .update(events)
    .set({
      title: input.title.trim(),
      description: input.description.trim(),
      date: input.date.trim(),
      time: input.time.trim(),
      location: input.location.trim(),
      essentials: input.essentials?.trim() || null,
      maxNum: input.maxNum && input.maxNum > 0 ? input.maxNum : null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(events.id, input.eventId), eq(events.organizerId, organizer.id))
    );

  await notifySubscribers({
    targetType: "event",
    targetId: input.eventId,
    message: `🔄 <b>تم تحديث الفعالية:</b> ${input.title.trim()}\n📅 ${input.date.trim()} • ⏰ ${input.time.trim()}\n🔗 ${SITE_URL}/events/${input.eventId}`,
  });

  return { ok: true };
}