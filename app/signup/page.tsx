"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";
import { Link } from "next-view-transitions";
import imageCompression from "browser-image-compression";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email"));

    const fileInput = e.currentTarget.elements.namedItem("profileImg") as HTMLInputElement | null;
    const profileFile = fileInput?.files?.[0];

    const cleanEmail = email.trim().toLowerCase();

    if (!profileFile) {
      setError("يرجى اختيار صورة للملف الشخصي.");
      setLoading(false);
      return;
    }

    // 1. Compress the image in the browser BEFORE uploading (so it loads faster + saves ImageKit Quota)
    const compressedFile = await imageCompression(profileFile, {
      maxSizeMB: 0.3,          // Max ~300KB
      maxWidthOrHeight: 800,   // Good crisp size for profile avatars
      useWebWorker: true,
    });

    // 2. Upload compressed image to our API route
    const uploadFd = new FormData();
    uploadFd.append("file", compressedFile);
    uploadFd.append("folder", "tatawwa/profiles");

    const uploadRes = await fetch("/api/upload", {
      method: "POST",
      body: uploadFd,
    })

    if (!uploadRes.ok) {
      setError("فشل رفع صورة الملف الشخصي.");
      setLoading(false);
      return;
    }

    const { url: profileImageUrl } = (await uploadRes.json()) as { url: string };

    const { error: signUpError } = await authClient.signUp.email({
      name: String(fd.get("name")),
      email: cleanEmail,
      password: String(fd.get("password")),
      age: Number(fd.get("age")),
      fbLink: String(fd.get("fbLink") || ""),
      instaLink: String(fd.get("instaLink") || ""),
      tiktokLink: String(fd.get("tiktokLink") || ""),
      ytLink: String(fd.get("ytLink") || ""),
      website: String(fd.get("website") || ""),
      whatsappNumber: String(fd.get("whatsappNumber") || ""),
      telegramNumber: String(fd.get("telegramNumber") || ""),
      image: profileImageUrl
    });

    if (signUpError) {
      setError(signUpError.message || "حدث خطأ أثناء إنشاء الحساب");
      setLoading(false);
      return;
    }

    await authClient.emailOtp.sendVerificationOtp({
      email: cleanEmail,
      type: "email-verification",
    });

    router.push(`/email-verify?email=${encodeURIComponent(cleanEmail)}`);
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="mb-1 text-2xl font-bold text-zinc-900 dark:text-white">
          إنشاء حساب منظم تطوع
        </h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
          سجّل بياناتك لإنشاء ومشاركة مبادرات التطوع في مصر
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">اسمك ثنائي او اسم المنظمة*</label>
              <input name="name" required className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">السن *</label>
              <input name="age" type="number" min={16} max={99} required className={inputClass} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">البريد الإلكتروني *</label>
            <input name="email" type="email" required className={inputClass} dir="ltr" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">كلمة المرور *</label>
            <input name="password" type="password" minLength={8} required className={inputClass} dir="ltr" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">صورة الملف الشخصي*</label>
            <input
              type="file"
              name="profileImg"
              accept="image/*"
              required
              aria-required="true"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              روابط التواصل لتأكيد حسابك
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="fbLink" placeholder="رابط فيسبوك" className={inputClass} dir="ltr" />
              <input name="instaLink" placeholder="رابط إنستجرام" className={inputClass} dir="ltr" />
              <input name="tiktokLink" placeholder="رابط تيك توك" className={inputClass} dir="ltr" />
              <input name="ytLink" placeholder="رابط يوتيوب" className={inputClass} dir="ltr" />
              <input name="whatsappNumber" placeholder="رقم واتساب" className={inputClass} dir="ltr" />
              <input name="telegramNumber" placeholder="رقم أو يوزر تيليجرام" className={inputClass} dir="ltr" />
              <input name="website" placeholder="الموقع الإلكتروني" className={`${inputClass} sm:col-span-2`} dir="ltr" />
            </div>
          </div>

          <small>سيتم مراجعة روابط التواصل بواسطة الفريق.</small>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "جاري الإرسال..." : "طلب انشاء حساب"}
          </button>

          <Link href="/login" className="text-center block my-1 underline">لديك حساب بالفعل؟</Link>
        </form>
      </div>
    </main>
  );
}