import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { db } from "@/app/db";
import { activationRequests, user } from "@/app/db/schema";
import { requireAdmin } from "@/app/lib/session";
import { Suspense } from "react";

async function SessionBadge({
  params,
}: {
  params: Promise<{ id: string }>;
}) {

  await requireAdmin();
  const { id } = await params;

  const [record] = await db
    .select({
      request: activationRequests,
      organizer: user,
    })
    .from(activationRequests)
    .innerJoin(user, eq(activationRequests.organizerId, user.id))
    .where(eq(activationRequests.id, Number(id)));

  if (!record) notFound();

  async function handleDecision(formData: FormData) {
    "use server";
    await requireAdmin();
    const decision = String(formData.get("decision")) as "approved" | "rejected";
    const note = String(formData.get("adminNote") || "");

    await db
      .update(activationRequests)
      .set({
        status: decision,
        adminNote: note,
        reviewedAt: new Date().toISOString(),
      })
      .where(eq(activationRequests.id, Number(id)));

    await db
      .update(user)
      .set({ isActivated: decision === "approved" })
      .where(eq(user.id, record.organizer.id));

    redirect("/admin/organizers");
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
            طلب تفعيل حساب #{record.request.id}
          </h1>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            {record.request.status}
          </span>
        </div>

        <dl className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
          <div><strong>الاسم:</strong> {record.organizer.name}</div>
          <div><strong>البريد:</strong> {record.organizer.email} ({record.organizer.emailVerified ? "✅ مؤكد" : "❌ غير مؤكد"})</div>
          <div><strong>السن:</strong> {record.organizer.age}</div>
          <div><strong>واتساب:</strong> {record.organizer.whatsappNumber || "—"}</div>
          <div><strong>فيسبوك:</strong> {record.organizer.fbLink || "—"}</div>
          <div><strong>إنستجرام:</strong> {record.organizer.instaLink || "—"}</div>
        </dl>

        <form action={handleDecision} className="mt-6 space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <textarea
            name="adminNote"
            placeholder="ملاحظة الإدارة (اختياري)"
            className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <div className="flex gap-3">
            <button
              name="decision"
              value="approved"
              className="flex-1 rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700"
            >
              ✅ تفعيل الحساب
            </button>
            <button
              name="decision"
              value="rejected"
              className="flex-1 rounded-lg bg-red-600 py-2.5 font-semibold text-white hover:bg-red-700"
            >
              ❌ رفض الطلب
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
})  {
  return (
    <Suspense fallback={<div className="h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
      <SessionBadge params={params} />
    </Suspense>
  )
}