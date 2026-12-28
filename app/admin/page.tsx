import { Suspense } from "react";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { activationRequests, user } from "@/app/db/schema";
import { requireUser } from "@/app/lib/session";
import { Link } from "next-view-transitions";

async function requireAdmin() {
  const current = await requireUser();
  const role = (current as { role?: string | null }).role;
  if (role !== "admin") {
    redirect("/");
  }
  return current;
}

async function reviewRequestAction(formData: FormData) {
  "use server";
  await requireAdmin();

  const requestId = String(formData.get("requestId") ?? "");
  const organizerId = String(formData.get("organizerId") ?? "");
  const decision = String(formData.get("decision") ?? ""); // "approve" | "reject"

  if (!requestId || !organizerId || !["approve", "reject"].includes(decision)) {
    return;
  }

  const approved = decision === "approve";

  await db
    .update(user)
    .set({ isActivated: approved })
    .where(eq(user.id, organizerId));

  await db
    .update(activationRequests)
    .set({ status: approved ? "approved" : "rejected" })
    .where(eq(activationRequests.id, requestId));

  revalidatePath("/admin");
  revalidatePath("/organizers");
}

async function AdminQueue() {
  await requireAdmin();

  const rows = await db
    .select({
      id: activationRequests.id,
      organizerId: activationRequests.organizerId,
      status: activationRequests.status,
      adminNote: activationRequests.adminNote,
      createdAt: activationRequests.createdAt,
      organizerName: user.name,
      organizerEmail: user.email,
      organizerImage: user.image,
      emailVerified: user.emailVerified,
      isActivated: user.isActivated,
      whatsapp: user.whatsappNumber,
      telegram: user.telegramNumber,
      website: user.website,
    })
    .from(activationRequests)
    .innerJoin(user, eq(activationRequests.organizerId, user.id))
    .orderBy(desc(activationRequests.createdAt));

  return (
    <div className="space-y-4">
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          لا توجد طلبات مراجعة حالياً.
        </div>
      ) : (
        rows.map((req) => (
          <Link
            key={req.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center"
            href={`/profile/${req.organizerId}`}
          >
            <div className="flex items-start gap-3.5">
              <img
                src={req.organizerImage || "/logo.png"}
                alt={req.organizerName}
                className="h-12 w-12 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
              />
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-zinc-900 dark:text-white">
                    {req.organizerName}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    الحالة: {req.status}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {req.isActivated ? "مفعّل" : "غير مفعّل"}
                  </span>
                </div>

                <p className="text-zinc-600 dark:text-zinc-400" dir="ltr">
                  {req.organizerEmail} • verified: {String(req.emailVerified)}
                </p>

                {(req.whatsapp || req.telegram || req.website) && (
                  <p className="text-zinc-500 dark:text-zinc-400" dir="ltr">
                    {[req.whatsapp, req.telegram, req.website].filter(Boolean).join(" | ")}
                  </p>
                )}

                {req.adminNote && (
                  <p className="rounded-lg bg-zinc-50 px-2.5 py-1.5 font-semibold text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                    {req.adminNote}
                  </p>
                )}
              </div>
            </div>

            <form action={reviewRequestAction} className="flex shrink-0 gap-2">
              <input type="hidden" name="requestId" value={req.id} />
              <input type="hidden" name="organizerId" value={req.organizerId} />
              <button
                type="submit"
                name="decision"
                value="approve"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                تفعيل
              </button>
              <button
                type="submit"
                name="decision"
                value="reject"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
              >
                رفض / إيقاف
              </button>
            </form>
          </Link>
        ))
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">
          لوحة الإدارة — مراجعة المنظّمين 🛡️
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          راجع حسابات المنظّمين وطلبات الحسابات وفعّل المنظّمين المعتمدين.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <AdminQueue />
      </Suspense>
    </main>
  );
}