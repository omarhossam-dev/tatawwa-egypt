import { Link } from "next-view-transitions";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";
import ShareProfileButton from "./ShareProfileButton";

export async function OrganizerProfileView({
  userId,
  isOwnProfile = false,
}: {
  userId: string;
  isOwnProfile?: boolean;
}) {
  const foundUsers = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (foundUsers.length === 0) {
    notFound();
  }

  const profileUser = foundUsers[0];
  const organizerEvents = await db
    .select()
    .from(events)
    .where(eq(events.organizerId, profileUser.id))
    .orderBy(desc(events.createdAt));

  const hasAnyLink = Boolean(
    profileUser.fbLink ||
    profileUser.instaLink ||
    profileUser.tiktokLink ||
    profileUser.ytLink ||
    profileUser.website ||
    profileUser.whatsappNumber ||
    profileUser.telegramNumber
  );

  const userWebsite = profileUser.website?.startsWith('https//') ? profileUser.website : `https://${profileUser.website}`

  const socialLinks = [
    {
      key: "website",
      href: userWebsite,
      label: "الموقع الإلكتروني",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm88,104a87.61,87.61,0,0,1-3.33,24H174.16a157.44,157.44,0,0,0,0-48h38.51A87.61,87.61,0,0,1,216,128ZM102,168H154a115.11,115.11,0,0,1-26,45A115.27,115.27,0,0,1,102,168Zm-3.9-16a140.84,140.84,0,0,1,0-48h59.88a140.84,140.84,0,0,1,0,48ZM40,128a87.61,87.61,0,0,1,3.33-24H81.84a157.44,157.44,0,0,0,0,48H43.33A87.61,87.61,0,0,1,40,128ZM154,88H102a115.11,115.11,0,0,1,26-45A115.27,115.27,0,0,1,154,88Zm52.33,0H170.71a135.28,135.28,0,0,0-22.3-45.6A88.29,88.29,0,0,1,206.37,88ZM107.59,42.4A135.28,135.28,0,0,0,85.29,88H49.63A88.29,88.29,0,0,1,107.59,42.4ZM49.63,168H85.29a135.28,135.28,0,0,0,22.3,45.6A88.29,88.29,0,0,1,49.63,168Zm98.78,45.6a135.28,135.28,0,0,0,22.3-45.6h35.66A88.29,88.29,0,0,1,148.41,213.6Z" />
        </svg>
      ),
      className:
        "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60",
    },
    {
      key: "fb",
      href: profileUser.fbLink,
      label: "فيسبوك",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,191.63V152h24a8,8,0,0,0,0-16H136V112a16,16,0,0,1,16-16h16a8,8,0,0,0,0-16H152a32,32,0,0,0-32,32v24H96a8,8,0,0,0,0,16h24v63.63a88,88,0,1,1,16,0Z" />
        </svg>
      ),
      className:
        "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60",
    },
    {
      key: "insta",
      href: profileUser.instaLink,
      label: "إنستغرام",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80A56.06,56.06,0,0,0,176,24Zm40,152a40,40,0,0,1-40,40H80a40,40,0,0,1-40-40V80a40,40,0,0,1,40-40h96a40,40,0,0,1,40,40ZM128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm52-88a8,8,0,1,1-8-8A8,8,0,0,1,180,72Z" />
        </svg>
      ),
      className:
        "bg-pink-50 text-pink-700 hover:bg-pink-100 dark:bg-pink-950/60 dark:text-pink-300 dark:hover:bg-pink-900/60",
    },
    {
      key: "tiktok",
      href: profileUser.tiktokLink,
      label: "تيك توك",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M224,72a48.05,48.05,0,0,1-48-48,8,8,0,0,0-8-8H144a8,8,0,0,0-8,8V152a24,24,0,1,1-34.36-21.31A8,8,0,0,0,104,123V80.44a8,8,0,0,0-8-8A64,64,0,1,0,152,144V90.46A63.86,63.86,0,0,0,200,104a8,8,0,0,0,8-8V72Z" />
        </svg>
      ),
      className:
        "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700",
    },
    {
      key: "yt",
      href: profileUser.ytLink,
      label: "يوتيوب",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M164.44,105.88l-64,32a8,8,0,0,1-11.56-7.12V66.76a8,8,0,0,1,11.56-7.12l64,32a8,8,0,0,1,0,14.24ZM232,128a104,104,0,1,1-104-104A104.11,104.11,0,0,1,232,128Zm-48,0a8,8,0,0,0-4.42-7.12l-96-48A8,8,0,0,0,72,80V176a8,8,0,0,0,11.58,7.12l96-48A8,8,0,0,0,184,128Z" />
        </svg>
      ),
      className:
        "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-900/60",
    },
    {
      key: "whatsapp",
      href: profileUser.whatsappNumber
        ? `https://wa.me/${profileUser.whatsappNumber.replace(/\D/g, "")}`
        : "",
      label: "واتساب",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M187.58,144.84l-32-16a8,8,0,0,0-8,.5l-14.69,9.45a76.46,76.46,0,0,1-33.42-33.42l9.45-14.69a8,8,0,0,0,.5-8l-16-32A8,8,0,0,0,85,48C70.32,48,58.19,60.13,58.19,74.81c0,70.21,52.79,123,123,123,14.68,0,26.81-12.13,26.81-26.81A8,8,0,0,0,202,168Z" />
        </svg>
      ),
      className:
        "bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950/60 dark:text-green-300 dark:hover:bg-green-900/60",
      dir: "ltr" as const,
    },
    {
      key: "telegram",
      href: profileUser.telegramNumber
        ? `https://t.me/${profileUser.telegramNumber.replace(/^@/, "").replace(/\D/g, "")}`
        : "",
      label: "تيليجرام",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256" aria-hidden="true">
          <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm43.52,71.15-16.16,76.4a4,4,0,0,1-6.57,2.15l-27.8-25.33-14.91,14.34a4,4,0,0,1-6.75-2.23l-6.06-33.36L79.83,116.8a4,4,0,0,1,1.1-7.15l79.35-24.64A4,4,0,0,1,171.52,95.15Z" />
        </svg>
      ),
      className:
        "bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60",
      dir: "ltr" as const,
    },
  ].filter((l) => Boolean(l.href));

  return (
    <div className="space-y-8">
      {/* ===== Profile Header Card ===== */}
      <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* Decorative gradient banner */}
        <div className="h-24 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 sm:h-28 dark:from-emerald-700 dark:via-teal-700 dark:to-cyan-800" />

        <div className="relative px-4 pb-6 sm:px-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:gap-5">
            {/* Circular avatar overlapping the banner */}
            <div className="-mt-12 shrink-0 sm:-mt-14">
              <img
                src={profileUser.image || "/logo.png"}
                alt={profileUser.name || "Profile"}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md sm:h-28 sm:w-28 dark:border-zinc-900"
              />
            </div>

            {/* Name + meta */}
            <div className="flex-1 text-center sm:pb-1 sm:text-start">
              <h1 className="text-xl font-extrabold text-zinc-900 sm:text-2xl sm:pt-4 dark:text-white">
                {profileUser.name || "منظم فعاليات"}
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                منظم فعاليات تطوعية
              </p>
            </div>
          </div>

          {/* Social / contact links */}
          {hasAnyLink && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              {socialLinks.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir={link.dir}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${link.className}`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          )}

          {/* Actions */}

          <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start">
            <ShareProfileButton profileId={profileUser.id} />

            {(isOwnProfile && profileUser.isActivated) && (
              <Link
                href="/events/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <span className="text-base leading-none">+</span>
                فعالية جديدة
              </Link>
            )}
            {isOwnProfile && (
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-2.5 text-sm font-bold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                الإعدادات
              </Link>
            )}
          </div>

        </div>
      </section>

      {/* ===== Events Section ===== */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-zinc-900 sm:text-xl dark:text-white">
            الفعاليات التطوعية المضافة
          </h2>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            {organizerEvents.length} فعالية
          </span>
        </div>

        {organizerEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-2xl dark:bg-zinc-800">
              📭
            </div>
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              لا توجد فعاليات مضافة حتى الآن
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              ستظهر هنا الفعاليات التي ينظمها هذا المستخدم.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {organizerEvents.map((ev) => {
              const typeMeta = EVENT_TYPE_META[ev.type];
              const govMeta = GOVERNORATE_META[ev.governorate];
              return (
                <Link
                  key={ev.id}
                  href={`/events/${ev.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-600"
                >
                  {/* Colored top strip */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500 dark:from-emerald-600 dark:to-teal-700" />

                  <div className="flex flex-1 flex-col p-5">
                    {/* Type + governorate badges */}
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <span>{typeMeta.emoji}</span>
                        <span>
                          {ev.type === "other" && ev.customType
                            ? ev.customType
                            : typeMeta.labelAr}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        📍 {govMeta.labelAr}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="line-clamp-2 font-bold text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                      {ev.title}
                    </h3>

                    {/* Description */}
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {ev.description}
                    </p>

                    {/* Footer: date + CTA */}
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                        📅 {ev.date}
                      </span>
                      <span className="text-xs font-bold text-emerald-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-emerald-400">
                        عرض التفاصيل ←
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}