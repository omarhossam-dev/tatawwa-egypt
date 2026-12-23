"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";
import { submitAccountRequest } from "@/app/actions/settings";

type Props = {
  userEmail: string;
  userName: string;
  emailVerified: boolean;
  isActivated: boolean;
};

export default function SettingsClient({
  userEmail,
  userName,
  emailVerified,
  isActivated,
}: Props) {
  const router = useRouter();

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Request email change state
  const [newEmail, setNewEmail] = useState("");
  const [emailReqLoading, setEmailReqLoading] = useState(false);
  const [emailReqMsg, setEmailReqMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Request account deletion state
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Logout state
  const [loggingOut, setLoggingOut] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);

    if (newPassword.length < 8) {
      setPwMsg({ type: "err", text: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "err", text: "كلمة المرور الجديدة وتأكيدها غير متطابقين." });
      return;
    }

    setPwLoading(true);
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: false,
    });
    setPwLoading(false);

    if (error) {
      setPwMsg({ type: "err", text: error.message || "تأكد من صحة كلمة المرور الحالية." });
      return;
    }

    setPwMsg({ type: "ok", text: "تم تغيير كلمة المرور بنجاح ✅" });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  async function handleEmailChangeRequest(e: React.FormEvent) {
    e.preventDefault();
    setEmailReqMsg(null);
    setEmailReqLoading(true);

    const res = await submitAccountRequest({
      type: "change_email",
      details: newEmail,
    });

    setEmailReqLoading(false);
    if (!res.ok) {
      setEmailReqMsg({ type: "err", text: res.error || "تعذر إرسال الطلب." });
      return;
    }

    setEmailReqMsg({ type: "ok", text: "تم إرسال طلب تغيير البريد للإدارة للمراجعة 📩" });
    setNewEmail("");
  }

  async function handleDeleteRequest(e: React.FormEvent) {
    e.preventDefault();
    setDeleteMsg(null);
    setDeleteLoading(true);

    const res = await submitAccountRequest({
      type: "delete_account",
      details: deleteReason,
    });

    setDeleteLoading(false);
    if (!res.ok) {
      setDeleteMsg({ type: "err", text: res.error || "تعذر إرسال الطلب." });
      return;
    }

    setDeleteMsg({ type: "ok", text: "تم إرسال طلب حذف الحساب للإدارة وسيتم التواصل معك." });
    setDeleteReason("");
  }

  async function handleLogout() {
    setLoggingOut(true);
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* 1. Account Activation Status Card */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              حالة الحساب
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {userName} • <span dir="ltr">{userEmail}</span>
            </p>
          </div>

          {!emailVerified ? (
            <span className="rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              ⚠️ البريد غير مؤكد
            </span>
          ) : isActivated ? (
            <span className="rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              ✅ حساب مفعّل وموثّق
            </span>
          ) : (
            <span className="rounded-full bg-sky-100 px-3.5 py-1.5 text-xs font-bold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              ⏳ قيد مراجعة الإدارة
            </span>
          )}
        </div>

        {!emailVerified && (
          <div className="mt-4 rounded-xl bg-amber-50 p-3.5 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            يرجى تأكيد بريدك الإلكتروني أولاً حتى يتم إرسال طلب تفعيل حسابك إلى الإدارة.{" "}
            <a
              href={`/email-verify?email=${encodeURIComponent(userEmail)}`}
              className="font-bold underline"
            >
              تأكيد البريد الآن
            </a>
          </div>
        )}

        {emailVerified && !isActivated && (
          <div className="mt-4 rounded-xl bg-sky-50 p-3.5 text-xs text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
            تم تأكيد بريدك الإلكتروني بنجاح. يراجع فريق الإدارة بياناتك حالياً لتفعيل إمكانية نشر الفعاليات التطوعية.
          </div>
        )}
      </section>

      {/* 2. Change Password */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-white">
          تغيير كلمة المرور 🔐
        </h2>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">كلمة المرور الحالية</label>
            <input
              type="password"
              required
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                minLength={8}
                dir="ltr"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">تأكيد كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                minLength={8}
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {pwMsg && (
            <p
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                pwMsg.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              }`}
            >
              {pwMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={pwLoading}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {pwLoading ? "جاري الحفظ..." : "حفظ كلمة المرور الجديدة"}
          </button>
        </form>
      </section>

      {/* 3. Request Email Change */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-1 text-lg font-bold text-zinc-900 dark:text-white">
          طلب تغيير البريد الإلكتروني ✉️
        </h2>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
          لحماية حسابك، يتم تغيير البريد الإلكتروني بعد مراجعة الإدارة.
        </p>

        <form onSubmit={handleEmailChangeRequest} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            dir="ltr"
            placeholder="new-email@example.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={emailReqLoading}
            className="shrink-0 rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-bold text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {emailReqLoading ? "جاري الإرسال..." : "إرسال الطلب"}
          </button>
        </form>

        {emailReqMsg && (
          <p
            className={`mt-3 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              emailReqMsg.type === "ok"
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
            }`}
          >
            {emailReqMsg.text}
          </p>
        )}
      </section>

      {/* 4. Danger Zone: Request Delete Account & Log Out */}
      <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-900/50 dark:bg-zinc-900">
        <h2 className="mb-1 text-lg font-bold text-red-600 dark:text-red-400">
          إدارة الحساب والخروج
        </h2>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
          يمكنك تسجيل الخروج الآن أو إرسال طلب لإزالة حسابك من المنصة.
        </p>

        <form onSubmit={handleDeleteRequest} className="space-y-3 border-b border-zinc-200 pb-5 dark:border-zinc-800">
          <input
            type="text"
            placeholder="سبب طلب حذف الحساب (اختياري)"
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={deleteLoading}
            className="rounded-xl border border-red-300 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
          >
            {deleteLoading ? "جاري الإرسال..." : "طلب حذف الحساب"}
          </button>

          {deleteMsg && (
            <p
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                deleteMsg.type === "ok"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              }`}
            >
              {deleteMsg.text}
            </p>
          )}
        </form>

        <div className="pt-5">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loggingOut ? "جاري تسجيل الخروج..." : "تسجيل الخروج"}
          </button>
        </div>
      </section>
    </div>
  );
}