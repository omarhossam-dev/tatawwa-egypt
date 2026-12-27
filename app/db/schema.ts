import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { EVENT_TYPES } from "../constants/event-types";
import { GOVERNORATES } from "../constants/governorates";

// 1. Users table (Organizers + Admins)
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull().default(18),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  // passwordHash: text("password_hash").notNull(), --> Better Auth stores passwords in `account.password` — keeping a required passwordHash on user will fail signUp.email.
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),

  role: text("role", { enum: ["organizer", "admin"] })
    .notNull()
    .default("organizer"),
  isActivated: integer("is_activated", { mode: "boolean" })
    .notNull()
    .default(false),

  fbLink: text("fb_link"),
  instaLink: text("insta_link"),
  tiktokLink: text("tiktok_link"),
  ytLink: text("yt_link"),
  website: text("website"),
  whatsappNumber: text("whatsapp_number"),
  telegramNumber: text("telegram_number"),
})

// 2. Better Auth required tables (sessions, passwords, OTP codes)
export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// 3. Admin Activation Requests table (/admin/requests/[id])
export const activationRequests = sqliteTable("activation_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  organizerId: text("organizer_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  status: text("status", { enum: ["pending", "approved", "rejected"] })
    .notNull()
    .default("pending"),
  adminNote: text("admin_note"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  reviewedAt: text("reviewed_at"),
});

// 4. Events Table (linked to user.id) 
export const events = sqliteTable("events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  organizerId: text("organizer_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  type: text("type", { enum: EVENT_TYPES }).notNull(),
  customType: text("custom_type"), // Used when type === "other"
  essentials: text("essentials"),
  governorate: text("governorate", { enum: GOVERNORATES }).notNull(),
  location: text("location").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  maxNum: integer("max_num"), // optional max volunteers (auto null)
  createdAt: text("created_at")
    .$defaultFn(() => new Date().toISOString())  
    .notNull(),
  updatedAt: text("updated_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString())
    .$onUpdate(() => new Date().toISOString()),
  
  // After event
  isDone: integer("is_done", { mode: "boolean" }).default(false).notNull(),
  attendanceCount: integer("attendance_count"),
  afterNotes: text("after_count"),

  // IMAGES
  // JSON array strings of ImageKit URLs (e.g. '["https://..."]')
  beforeImages: text("before_images").default("[]").notNull(),
  afterImages: text("after_images").default("[]").notNull(),
})

export const telegramSubscriptions = sqliteTable("telegram_subscriptions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  chatId: text("chat_id").notNull(), // Visitor's Telegram chat ID
  targetType: text("target_type").notNull(), // "organizer" | "event"
  targetId: text("target_id").notNull(), // organizerId or eventId
  createdAt: integer("created_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .notNull(),
})

export type Organizer = typeof user.$inferSelect;
export type NewOrganizer = typeof user.$inferInsert;

export type VolunteerEvent = typeof events.$inferSelect;
export type NewVolunteerEvent = typeof events.$inferInsert;