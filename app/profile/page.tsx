import { Suspense } from "react";
import { requireUser } from "@/app/lib/session";
import { OrganizerProfileView } from "@/app/components/OrganizerProfileView";
import { redirect } from "next/navigation";

async function CurrentUserProfile() {
  const currentUser = await requireUser();

  if (!currentUser) redirect("/login");

  return <OrganizerProfileView userId={currentUser.id} isOwnProfile />;
}

export default function MyProfilePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <CurrentUserProfile />
      </Suspense>
    </main>
  );
}