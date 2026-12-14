"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export default function EmailVerifyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: verifyError } = await authClient.emailOtp.verifyEmail({
      email,
      otp,
    });

    if (verifyError) {
      setError(verifyError.message || "كود التحقق غير صحيح");
      setLoading(false);
      return;
    }

    router.push("/settings");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">
          تأكيد البريد الإلكتروني
        </h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
          أدخل كود التحقق المرسل إلى <span className="font-semibold">{email}</span>
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-2 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </p>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            placeholder="000000"
            required
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-center text-2xl tracking-[0.5em] text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "جاري التحقق..." : "تأكيد الكود"}
          </button>
        </form>
      </div>
    </main>
  );
}