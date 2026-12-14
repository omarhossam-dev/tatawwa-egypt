import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { EVENT_TYPES } from "../constants/event-types";
import { GOVERNORATES } from "../constants/governorates";

export const organizers = sqliteTable("organizers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  joinedAt: text("joined_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  
  fbLink: text("fb_link"),
  instaLink: text("insta_link"),
  tiktokLink: text("tiktok_link"),
  ytLink: text("yt_link"),
  website: text("website"),
  whatsappNumber: text("whatsapp_number"),
  telegramNumber: text("telegram_number"),
})

export const events = sqliteTable("events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  organizerId: integer("organizer_id")
    .notNull()
    .references(() => organizers.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  type: text("type", { enum: EVENT_TYPES }).notNull(),
  customType: text("custom_type"), // Used when type === "other"
  essentials: text("essentials", { mode: "json" })
    .$type<string[]>()
    .notNull()
    .$defaultFn(() => []),
  governorate: text("governorate", { enum: GOVERNORATES }).notNull(),
  address: text("address").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  maxNum: integer("max_num"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

export type Organizer = typeof organizers.$inferSelect;
export type NewOrganizer = typeof organizers.$inferInsert;

export type VolunteerEvent = typeof events.$inferSelect;
export type NewVolunteerEvent = typeof events.$inferInsert;