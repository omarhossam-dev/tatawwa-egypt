import { Suspense } from "react";
import { OrganizerProfileView } from "@/app/components/OrganizerProfileView";

export const instant = false

async function PublicOrganizerProfile({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  return <OrganizerProfileView userId={id} />;
}

export default function OrganizerByIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <PublicOrganizerProfile paramsPromise={params} />
      </Suspense>
    </main>
  );
}