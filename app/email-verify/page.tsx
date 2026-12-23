"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
// Import your Better Auth client (adjust path if yours is in another folder)
import { authClient } from "@/app/lib/auth-client";
import { createActivationRequestAfterVerify } from "@/app/actions/activation";

function EmailVerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read ?email=... from the URL safely
  const queryEmail = searchParams.get("email")?.trim() || "";
  const [email, setEmail] = useState(queryEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resentMsg, setResentMsg] = useState("");

  // Keep email state synced if queryEmail arrives after hydration
  useEffect(() => {
    if (queryEmail && !email) {
      setEmail(queryEmail);
    }
  }, [queryEmail, email]);

  // Countdown timer for the resend button
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Send or resend OTP only when we have a non-empty email
  async function handleResendOtp() {
    const targetEmail = email.trim() || queryEmail;
    if (!targetEmail) {
      setError("البريد الإلكتروني غير موجود. ارجع لصفحة إنشاء الحساب.");
      return;
    }
    if (resending || cooldown > 0) return;

    setResending(true);
    setError("");
    setResentMsg("");

    const { error: sendError } = await authClient.emailOtp.sendVerificationOtp({
      email: targetEmail,
      type: "email-verification",
    });

    setResending(false);

    if (sendError) {
      setError(sendError.message || "تعذر إرسال رمز التحقق");
      return;
    }

    setResentMsg("تم إرسال رمز التحقق إلى بريدك الإلكتروني ✉️");
    setCooldown(60);
  }

  // Verify the 6-digit OTP, then create the admin activation request
  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    const targetEmail = email.trim() || queryEmail;

    if (!targetEmail) {
      setError("البريد الإلكتروني غير موجود.");
      return;
    }

    setLoading(true);
    setError("");

    const { error: verifyError } = await authClient.emailOtp.verifyEmail({
      email: targetEmail,
      otp: otp.trim(),
    });

    if (verifyError) {
      setError(verifyError.message || "رمز التحقق غير صحيح");
      setLoading(false);
      return;
    }

    // Email is verified now -> send request to admin queue
    const reqRes = await createActivationRequestAfterVerify();
    if (!reqRes.ok) {
      setError(reqRes.error || "تم تأكيد البريد لكن حدث خطأ في إرسال الطلب");
      setLoading(false);
      return;
    }

    router.push("/settings");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-extrabold text-zinc-900 dark:text-white">
          تأكيد البريد الإلكتروني ✉️
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          أدخل الرمز المرسل إلى{" "}
          <span className="font-semibold text-zinc-900 dark:text-zinc-200">
            {email || queryEmail || "بريدك الإلكتروني"}
          </span>
        </p>

        <form onSubmit={handleVerify} className="mt-5 space-y-4">
          {/* Fallback input if the user opened /email-verify without ?email= */}
          {!queryEmail && (
            <div>
              <label className="mb-1 block text-sm font-medium">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">
              رمز التحقق (OTP)
            </label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-center text-lg tracking-widest dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
              {error}
            </p>
          )}

          {resentMsg && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {resentMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "جاري التحقق..." : "تأكيد وإرسال طلب التفعيل"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResendOtp}
          disabled={resending || cooldown > 0}
          className="mt-3 w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {resending
            ? "جاري الإرسال..."
            : cooldown > 0
              ? `إعادة إرسال الرمز بعد ${cooldown} ثانية`
              : "إعادة إرسال رمز التحقق"}
        </button>
      </div>
    </main>
  );
}

export default function EmailVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-zinc-500">
          جاري تحميل صفحة التحقق...
        </div>
      }
    >
      <EmailVerifyContent />
    </Suspense>
  );
}