import { Suspense } from "react";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { events, user } from "@/app/db/schema";
import { EVENT_TYPE_META } from "@/app/constants/event-types";
import { GOVERNORATE_META } from "@/app/constants/governorates";

async function LatestEventsGrid() {
  const latestEvents = await db
    .select({
      event: events,
      organizerName: user.name,
    })
    .from(events)
    .innerJoin(user, eq(events.organizerId, user.id))
    .orderBy(desc(events.createdAt))
    .limit(3);

  if (latestEvents.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
        <p className="text-base font-semibold text-zinc-700 dark:text-zinc-300">
          قريباً ستظهر هنا أولى الفرص التطوعية الموثّقة! 🌟
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          هل لديك مبادرة تطوعية؟ سجّل حسابك الآن وكن من أوائل المنظمين.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {latestEvents.map(({ event, organizerName }) => {
        const typeMeta = EVENT_TYPE_META[event.type];
        const govMeta = GOVERNORATE_META[event.governorate];
        return (
          <Link
            key={event.id}
            href={`/events/${event.id}`}
            className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-600"
          >
            <div>
              <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {typeMeta.emoji}{" "}
                  {event.type === "other" && event.customType
                    ? event.customType
                    : typeMeta.labelAr}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  📍 {govMeta.labelAr}
                </span>
              </div>

              <h3 className="text-lg font-bold text-zinc-900 group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                {event.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                {event.description}
              </p>
            </div>

            <div className="mt-5 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <div className="flex items-center justify-between">
                <span>بواسطة: {organizerName} ✅</span>
                <span>📅 {event.date}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function EventsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-48 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/70 bg-gradient-to-b from-emerald-50/70 via-white to-zinc-50 py-16 dark:border-zinc-800/70 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-950 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span>🛡️ جميع المنظمين موثّقون ومعتمدون</span>
            <span>•</span>
            <span>مجاني 100% 🇪🇬</span>
          </div>

          <h1 className="mx-auto max-w-3xl text-3xl font-black leading-tight text-zinc-900 dark:text-white sm:text-5xl sm:leading-[1.2]">
            ابدأ رحلتك في{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              التطوع
            </span>{" "}
            في كل محافظات مصر
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg">
            وداعاً للتشتت والصفحات الوهمية. اكتشف مبادرات تطوعية حقيقية وموثّقة
            بالقرب منك، اعرف كل التفاصيل قبل ما تتحرك، وشارك في صنع فرق حقيقي
            مجاناً وبدون أي تعقيد.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/events"
              className="w-full rounded-2xl bg-emerald-600 px-7 py-3.5 text-base font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 sm:w-auto"
            >
              استكشف الفرص التطوعية الآن 🚶‍♂️
            </Link>
            <Link
              href="/signup"
              className="w-full rounded-2xl border border-zinc-300 bg-white px-7 py-3.5 text-base font-bold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 sm:w-auto"
            >
              سجّل كمبادرة أو منظّم ✨
            </Link>
          </div>

          {/* Trust Pills */}
          <div className="mt-12 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xl">🗺️</div>
              <div className="mt-1 font-bold text-zinc-900 dark:text-white">
                27 محافظة مصرية
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                فلترة سريعة حسب محافظتك ونوع النشاط
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xl">🛡️</div>
              <div className="mt-1 font-bold text-zinc-900 dark:text-white">
                مراجعة وتوثيق يدوي
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                نتحقق من هوية وروابط كل منظّم قبل النشر
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xl">🎒</div>
              <div className="mt-1 font-bold text-zinc-900 dark:text-white">
                وضوح كامل قبل النزول
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                المكان، الموعد، والأدوات المطلوبة في مكان واحد
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Latest Events Preview (Streamed inside Suspense) */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-3xl">
              أحدث الفرص التطوعية 🌱
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              مبادرات حقيقية ينظمها شباب ومؤسسات موثّقة في مصر
            </p>
          </div>
          <Link
            href="/events"
            className="text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            عرض كل الفرص ←
          </Link>
        </div>

        <Suspense fallback={<EventsSkeleton />}>
          <LatestEventsGrid />
        </Suspense>
      </section>

      {/* 3. How It Works */}
      <section
        id="how-it-works"
        className="border-y border-zinc-200/80 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-900/40"
      >
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-3xl">
              كيف يعمل تطوّع مصر؟ 🤔
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              خطوات بسيطة وواضحة سواء كنت متطوعاً أو صاحب مبادرة
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {/* Volunteers */}
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3.5 py-1.5 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <span>👥 للمتطوعين (الأفراد)</span>
              </div>
              <ol className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    1
                  </span>
                  <span>
                    <strong>افتح الموقع وتصفح بحرية:</strong> لا تحتاج لدفع أي
                    رسوم أو خطوات معقدة لمشاهدة الفرص.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    2
                  </span>
                  <span>
                    <strong>فلتر حسب محافظتك واهتمامك:</strong> تنظيف شواطئ
                    ونيل، تشجير، كراتين إطعام، قوافل طبية، أو تعليم.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    3
                  </span>
                  <span>
                    <strong>انزل وشارك بأمان:</strong> راجع مكان التجمع والأدوات
                    المطلوبة وتواصل مباشرة مع المنظّم المعتمد.
                  </span>
                </li>
              </ol>
            </div>

            {/* Organizers */}
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-sky-100 px-3.5 py-1.5 text-sm font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                <span>🧑 للمنظمين والمبادرات</span>
              </div>
              <ol className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    1
                  </span>
                  <span>
                    <strong>أنشئ حسابك مجاناً:</strong> سجّل بالبريد الإلكتروني
                    وأضف روابط صفحاتك أو رقم واتساب/تيليجرام.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    2
                  </span>
                  <span>
                    <strong>توثيق الحساب:</strong> يراجع فريق الإدارة بياناتك
                    لتفعيل حسابك ومنحك شارة الثقة 🛡️.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    3
                  </span>
                  <span>
                    <strong>انشر فعالياتك مجاناً:</strong> شارك تفاصيل المكان
                    والصور والأدوات المطلوبة ليصل إليك المتطوعون بسهولة.
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CTA Section */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-l from-emerald-700 to-teal-700 text-white shadow-lg dark:border-emerald-800/50">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="p-8 sm:p-12 lg:col-span-7">
              <h2 className="text-2xl font-black leading-snug sm:text-4xl">
                عندك مبادرة تطوعية أو نفسك تبدأ تتطوع؟ 💚
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-emerald-50 sm:text-base">
                انضم لمجتمع تطوّع مصر اليوم. المنصة مجانية بالكامل، بدون أي
                عمولات أو إعلانات، ومصممة لتوصيل الخير لأهله في كل شبر في مصر.
              </p>
              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  href="/events"
                  className="rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
                >
                  تصفح الفرص المتاحة
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  أنشئ حساب منظّم مجاناً
                </Link>
              </div>
            </div>

            <div className="h-64 w-full bg-emerald-800/40 sm:h-80 lg:col-span-5 lg:h-full">
              <img
                src="/cta-volunteers.jpg"
                alt="شباب متطوعون في مصر يعملون معاً لخدمة المجتمع"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}