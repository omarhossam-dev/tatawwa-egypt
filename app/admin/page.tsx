import { requireAdmin } from "@/app/lib/session";
import Link from "next/link";
import { Suspense } from "react";

async function SessionBadge() {
  await requireAdmin();

  return (
    <>
      <h1>صفحة المسؤل</h1>
      <Link href="/admin/requests">الطلبات</Link>
    </>
  )
}

export default function AdminRootPage() {
  return (
    <Suspense fallback={<div className="h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
      <SessionBadge />
    </Suspense>
  )
}