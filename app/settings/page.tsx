import { Suspense } from "react";
import { requireUser } from "@/app/lib/session";
import SettingsClient from "./SettingsClient";

async function SettingsContent() {
  const user = await requireUser();

  return (
    <SettingsClient
      userName={user.name}
      userEmail={user.email}
      emailVerified={Boolean(user.emailVerified)}
      isActivated={Boolean(user.isActivated)}
    />
  );
}

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">
          إعدادات الحساب ⚙️
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          تابع حالة توثيق حسابك وتحكم في كلمة المرور وطلباتك.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-56 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}