import { requireAdmin } from "@/app/lib/session";
import { Suspense } from "react";

async function SessionBadge() {
  await requireAdmin();

  const users = ""

  return (
    <h1>Organizers page</h1>
  )
}

export default function RequestPage() {
  return (
    <Suspense fallback={<div className="h-5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
      <SessionBadge />
    </Suspense>
  )
}

