import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { activationRequests, user } from "@/app/db/schema";
import { requireAdmin } from "@/app/lib/session";
import { Suspense } from "react";

async function SessionBadge() {
  await requireAdmin();

  const rows = await db
    .select({
      organizer: user,
      requestId: activationRequests.id,
      requestStatus: activationRequests.status,
    })
    .from(user)
    .leftJoin(activationRequests, eq(activationRequests.organizerId, user.id))
    .orderBy(desc(user.createdAt));

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-white">
        جميع المنظمين ({rows.length})
      </h1>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              <th className="p-3">الاسم</th>
              <th className="p-3">البريد</th>
              <th className="p-3">السن</th>
              <th className="p-3">تأكيد البريد</th>
              <th className="p-3">حالة التفعيل</th>
              <th className="p-3">التواصل</th>
              <th className="p-3">الطلب</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {rows.map(({ organizer, requestId }) => (
              <tr key={organizer.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                <td className="p-3 font-medium">{organizer.name}</td>
                <td className="p-3">{organizer.email}</td>
                <td className="p-3">{organizer.age}</td>
                <td className="p-3">{organizer.emailVerified ? "✅" : "⏳"}</td>
                <td className="p-3">
                  {organizer.isActivated ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      مفعّل
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                      قيد المراجعة
                    </span>
                  )}
                </td>
                <td className="p-3 text-xs text-zinc-500">
                  {organizer.whatsappNumber || organizer.fbLink || "—"}
                </td>
                <td className="p-3">
                  {requestId ? (
                    <Link
                      href={`/admin/requests/${requestId}`}
                      className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      مراجعة #{requestId}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export default function AdminOrganizersPage() {
  return (
    <Suspense fallback={<div className="h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
      <SessionBadge />
    </Suspense>
  )
}