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
      <div className="relative overflow-hidden rounded-[1.75rem] border border-dashed border-emerald-300 bg-white px-6 py-12 text-center dark:border-emerald-900 dark:bg-zinc-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl dark:bg-emerald-950">
          🌱
        </div>
        <p className="mt-4 text-base font-extrabold text-zinc-800 dark:text-zinc-100">
          قريباً ستظهر هنا أولى الفرص التطوعية!
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-zinc-500 dark:text-zinc-400">
          هل لديك مبادرة تطوعية؟ سجّل حسابك وكن من أوائل المنظمين الذين يصنعون فرقاً.
        </p>
        <Link
          href="/signup"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
        >
          ابدأ مبادرتك مجاناً
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {latestEvents.map(({ event, organizerName }, index) => {
        const typeMeta = EVENT_TYPE_META[event.type];
        const govMeta = GOVERNORATE_META[event.governorate];

        return (
          <Link
            key={event.id}
            href={`/events/${event.id}`}
            className="group relative flex min-h-[245px] flex-col justify-between overflow-hidden rounded-[1.6rem] border border-zinc-200/80 bg-white p-5 shadow-[0_8px_30px_-20px_rgba(15,23,42,0.25)] transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_18px_45px_-24px_rgba(5,150,105,0.35)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-emerald-50 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:bg-emerald-900/30" />
            <div className="relative">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <span>{typeMeta.emoji}</span>
                  {event.type === "other" && event.customType
                    ? event.customType
                    : typeMeta.labelAr}
                </span>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  📍 {govMeta.labelAr}
                </span>
              </div>
              <h3 className="text-lg font-extrabold leading-8 text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                {event.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                {event.description}
              </p>
            </div>
            <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <span className="min-w-0 truncate font-semibold">بواسطة {organizerName} <span aria-hidden="true">✓</span></span>
              <span className="shrink-0">📅 {event.date}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function EventsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="جاري تحميل الفرص">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-[245px] animate-pulse rounded-[1.6rem] border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="h-6 w-24 rounded-full bg-zinc-100 dark:bg-zinc-800" />
          <div className="mt-8 h-5 w-3/4 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
          <div className="mt-3 h-3 w-full rounded bg-zinc-100 dark:bg-zinc-800" />
          <div className="mt-2 h-3 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

const volunteerSteps = [
  {
    number: "01",
    title: "اكتشف الفرص",
    description: "تصفّح المبادرات المتاحة مجاناً، من غير تسجيل أو خطوات معقدة.",
  },
  {
    number: "02",
    title: "اختر ما يناسبك",
    description: "حدّد محافظتك والنشاط الأقرب لاهتماماتك ووقتك.",
  },
  {
    number: "03",
    title: "شارك بأمان",
    description: "راجع التفاصيل وتواصل مباشرة مع المنظّم المعتمد.",
  },
];

const organizerSteps = [
  {
    number: "01",
    title: "أنشئ حسابك",
    description: "سجّل مجاناً وأضف بيانات المبادرة وروابط التواصل الرسمية.",
  },
  {
    number: "02",
    title: "أكمل التوثيق",
    description: "يراجع فريق الإدارة بياناتك قبل تفعيل حسابك ونشر فرصك.",
  },
  {
    number: "03",
    title: "انشر واصنع فرقاً",
    description: "أضف تفاصيل الفعالية ليجدك المتطوعون المناسبون بسهولة.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfdfb] text-zinc-900 selection:bg-emerald-200 selection:text-emerald-950 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-emerald-100/80 bg-gradient-to-b from-[#eaf8f0] via-[#f8fcf9] to-[#fbfdfb] dark:border-emerald-950 dark:from-[#082b20] dark:via-zinc-950 dark:to-zinc-950">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-emerald-300/25 blur-3xl motion-safe:animate-pulse dark:bg-emerald-500/10" />
          <div className="absolute -bottom-36 -left-20 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl dark:bg-teal-500/10" />
          <div className="absolute inset-0 opacity-[0.22] [background-image:radial-gradient(#059669_0.7px,transparent_0.7px)] [background-size:22px_22px] dark:opacity-[0.12]" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:px-8 lg:py-24">
          <div className="text-center lg:text-right">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white/75 px-4 py-2 text-xs font-extrabold text-emerald-800 shadow-sm shadow-emerald-900/5 backdrop-blur dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-50 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              منصة تطوّع مصر · مجانية بالكامل 🇪🇬
            </div>

            <h1 className="mx-auto max-w-3xl text-[2.45rem] font-black leading-[1.35] tracking-tight text-zinc-950 dark:text-white sm:text-5xl sm:leading-[1.28] lg:mx-0 lg:text-[3.55rem]">
              وقتك ممكن يغيّر
              <span className="relative mx-2 inline-block whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                حياة
                <svg aria-hidden="true" viewBox="0 0 150 12" className="absolute -bottom-1 left-0 h-2.5 w-full text-emerald-300 dark:text-emerald-700" fill="none">
                  <path d="M3 8C37 1 99 1 147 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
              <br className="hidden sm:block" />
              ويصنع فرقاً في مصر
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-zinc-600 dark:text-zinc-300 sm:text-lg sm:leading-9 lg:mx-0">
              اكتشف فرص تطوّع حقيقية وموثّقة في محافظتك. اعرف المكان والموعد وكل التفاصيل قبل ما تتحرك، وابدأ أثرَك بخطوة بسيطة.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/events"
                className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-700/20 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-700/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-0"
              >
                استكشف فرص التطوع
                <span className="transition-transform group-hover:-translate-x-1" aria-hidden="true">←</span>
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white/80 px-7 py-3.5 text-sm font-extrabold text-zinc-800 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:border-emerald-800 dark:hover:bg-zinc-900"
              >
                سجّل مبادرتك مجاناً <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 lg:justify-start">
              <span className="inline-flex items-center gap-1.5"><span className="text-emerald-600">✓</span> بدون رسوم أو عمولات</span>
              <span className="inline-flex items-center gap-1.5"><span className="text-emerald-600">✓</span> فرص بمختلف المحافظات</span>
              <span className="inline-flex items-center gap-1.5"><span className="text-emerald-600">✓</span> تفاصيل واضحة</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-emerald-200/60 to-teal-100/20 blur-2xl dark:from-emerald-900/30 dark:to-teal-900/10" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-2 shadow-[0_28px_80px_-35px_rgba(6,95,70,0.4)] dark:border-zinc-800 dark:bg-zinc-900">
              <div className="relative overflow-hidden rounded-[1.55rem] bg-emerald-900">
                <img
                  src="/cta-volunteers.jpg"
                  alt="متطوعون يعملون معاً لخدمة المجتمع"
                  width="900"
                  height="700"
                  fetchPriority="high"
                  className="aspect-[5/4] w-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                  <span className="inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur">كل خطوة لها أثر</span>
                  <p className="mt-3 text-xl font-black sm:text-2xl">معاً، نخلي الخير أقرب 💚</p>
                  <p className="mt-1 text-xs text-white/80 sm:text-sm">فرصة واحدة ممكن تكون بداية تغيير كبير.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 hidden items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-3 shadow-xl shadow-emerald-950/10 sm:flex dark:border-zinc-700 dark:bg-zinc-900">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl dark:bg-emerald-950">🛡️</span>
              <div>
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">مجتمع أكثر أماناً</p>
                <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">مراجعة بيانات المنظمين</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-emerald-100 bg-white/80 shadow-sm shadow-emerald-950/[0.03] backdrop-blur sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/70">
            {[
              { icon: "🗺️", title: "كل محافظات مصر", text: "اكتشف فرصاً قريبة منك" },
              { icon: "🛡️", title: "مراجعة وتوثيق", text: "بيانات المنظمين تخضع للمراجعة" },
              { icon: "🎒", title: "تفاصيل واضحة", text: "اعرف ما تحتاجه قبل المشاركة" },
            ].map((item, index) => (
              <div key={item.title} className={`flex items-center gap-3 px-5 py-4 sm:py-5 ${index ? "border-t border-emerald-100 sm:border-r sm:border-t-0 dark:border-zinc-800" : ""}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl dark:bg-emerald-950/70">{item.icon}</span>
                <div>
                  <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest opportunities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-extrabold tracking-wide text-emerald-700 dark:text-emerald-400">ابدأ من هنا</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-3xl">أحدث فرص التطوع 🌱</h2>
            <p className="mt-2 text-sm leading-7 text-zinc-500 dark:text-zinc-400">مبادرات ينظمها أفراد ومؤسسات في مختلف أنحاء مصر.</p>
          </div>
          <Link
            href="/events"
            className="inline-flex min-h-10 items-center gap-2 self-start text-sm font-extrabold text-emerald-700 transition-colors hover:text-emerald-800 sm:self-auto dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            كل الفرص المتاحة <span aria-hidden="true">←</span>
          </Link>
        </div>
        <Suspense fallback={<EventsSkeleton />}>
          <LatestEventsGrid />
        </Suspense>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative border-y border-zinc-200/80 bg-white py-16 sm:py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-extrabold tracking-wide text-emerald-700 dark:text-emerald-400">ببساطة ومن غير تعقيد</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-3xl">ابدأ في 3 خطوات 🤝</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-500 dark:text-zinc-400">سواء كنت تبحث عن فرصة للمشاركة أو تدير مبادرة وتحتاج متطوعين.</p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[1.75rem] border border-emerald-100 bg-[#f4fbf6] p-6 sm:p-8 dark:border-emerald-950 dark:bg-emerald-950/20">
              <div className="mb-7 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">للمشاركة وصنع الأثر</span>
                  <h3 className="mt-1 text-xl font-black text-zinc-900 dark:text-white">أنا متطوّع 👥</h3>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm dark:bg-zinc-900">💚</span>
              </div>
              <ol className="space-y-5">
                {volunteerSteps.map((step) => (
                  <li key={step.number} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xs font-black text-white shadow-md shadow-emerald-700/15">{step.number}</span>
                    <div className="pt-0.5">
                      <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">{step.title}</h4>
                      <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/events" className="mt-7 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-extrabold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25">
                اعثر على فرصتك <span className="mr-2" aria-hidden="true">←</span>
              </Link>
            </div>

            <div className="rounded-[1.75rem] border border-sky-100 bg-[#f4f9ff] p-6 sm:p-8 dark:border-sky-950 dark:bg-sky-950/15">
              <div className="mb-7 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-sky-700 dark:text-sky-400">لأصحاب المبادرات</span>
                  <h3 className="mt-1 text-xl font-black text-zinc-900 dark:text-white">أنا منظّم 🧑‍🤝‍🧑</h3>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm dark:bg-zinc-900">🚀</span>
              </div>
              <ol className="space-y-5">
                {organizerSteps.map((step) => (
                  <li key={step.number} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-xs font-black text-white shadow-md shadow-sky-700/15">{step.number}</span>
                    <div className="pt-0.5">
                      <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">{step.title}</h4>
                      <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/signup" className="mt-7 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sky-700 px-5 text-sm font-extrabold text-white transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-500/25">
                سجّل مبادرتك مجاناً <span className="mr-2" aria-hidden="true">←</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 px-6 py-10 text-white shadow-[0_25px_70px_-30px_rgba(4,120,87,0.65)] sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.06]" />
          <div aria-hidden="true" className="absolute -bottom-32 right-1/3 -z-10 h-80 w-80 rounded-full bg-teal-400/10 blur-2xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-emerald-50">الخير يبدأ بخطوة</span>
              <h2 className="mt-4 text-2xl font-black leading-[1.4] sm:text-3xl lg:text-4xl">عندك مبادرة؟ أو نفسك تكون سبب في فرق؟ 💚</h2>
              <p className="mt-4 max-w-xl text-sm leading-8 text-emerald-50/85 sm:text-base">
                انضم لمجتمع تطوّع مصر. منصة مجانية تساعد الخير يوصل للناس، وتجمع أصحاب المبادرات بالمتطوعين في مكان واحد.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/events" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-extrabold text-emerald-900 transition hover:-translate-y-0.5 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30">
                  تصفّح الفرص
                </Link>
                <Link href="/signup" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30">
                  أنشئ حساب منظّم
                </Link>
              </div>
            </div>
            <div className="hidden h-40 w-40 items-center justify-center rounded-[2rem] border border-white/15 bg-white/10 text-7xl shadow-inner backdrop-blur-sm lg:flex">
              🌱
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
