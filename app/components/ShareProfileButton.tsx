"use client";

import { useState } from "react";

export default function ShareProfileButton({ profileId }: { profileId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    // Build the canonical `/profile/[id]` URL using the current browser origin
    const url = `${window.location.origin}/profile/${profileId}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard permission is blocked
      window.prompt("انسخ رابط الملف الشخصي:", url);
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-bold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
    >
      {copied ? "تم نسخ الرابط ✅" : "مشاركة الملف 🔗"}
    </button>
  );
}