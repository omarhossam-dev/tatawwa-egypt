"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { createEvent } from "@/app/actions/events";

type Option = { key: string; label: string };

export default function NewEventFormClient({
  organizerName,
  eventTypes,
  governorates,
}: {
  organizerName: string;
  eventTypes: Option[];
  governorates: Option[];
}) {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 3) {
      setError("الحد الأقصى للصور قبل التطوع هو 3 صور فقط.");
      const trimmed = files.slice(0, 3);
      setSelectedFiles(trimmed);
      setPreviews(trimmed.map((f) => URL.createObjectURL(f)));
      return;
    }

    setError("");
    setSelectedFiles(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const fd = new FormData(e.currentTarget);

      // 1. Compress & upload each selected "Before" image to ImageKit
      const uploadedUrls: string[] = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        setStatusText(`جاري ضغط ورفع الصورة ${i + 1} من ${selectedFiles.length}...`);

        const compressed = await imageCompression(selectedFiles[i], {
          maxSizeMB: 0.4,          // Keep each photo under ~400KB
          maxWidthOrHeight: 1280,  // Crisp on mobile & desktop
          useWebWorker: true,
        });

        const uploadFd = new FormData();
        uploadFd.append("file", compressed);
        uploadFd.append("folder", "tatawwa/events/before");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: uploadFd,
        });

        if (!res.ok) {
          throw new Error("فشل رفع إحدى الصور. حاول مرة أخرى.");
        }

        const { url } = (await res.json()) as { url: string };
        uploadedUrls.push(url);
      }

      // 2. Save the event in Turso via Server Action
      setStatusText("جاري حفظ الفعالية...");

      const rawMaxNum = String(fd.get("maxNum") ?? "").trim();
      const maxNum = rawMaxNum ? Number(rawMaxNum) : null;

      const result = await createEvent({
        title: String(fd.get("title") ?? ""),
        description: String(fd.get("description") ?? ""),
        type: String(fd.get("type") ?? ""),
        customType: String(fd.get("customType") ?? ""),
        governorate: String(fd.get("governorate") ?? ""),
        location: String(fd.get("location") ?? ""),
        date: String(fd.get("date") ?? ""),
        time: String(fd.get("time") ?? ""),
        essentials: String(fd.get("essentials") ?? ""),
        maxNum: maxNum && !Number.isNaN(maxNum) ? maxNum : null,
        beforeImages: uploadedUrls,
      });

      if (!result.ok || !result.id) {
        setError(result.error || "تعذر إنشاء الفعالية.");
        setLoading(false);
        setStatusText("");
        return;
      }

      router.push(`/events/${result.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
      setLoading(false);
      setStatusText("");
    }
  }

  const inputClass =
    "w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        النشر باسم المنظّم المعتمد:{" "}
        <strong className="text-zinc-800 dark:text-zinc-200">{organizerName}</strong>
      </p>

      {error && (
        <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-semibold">عنوان الفعالية *</label>
        <input
          name="title"
          required
          placeholder="مثال: تنظيف ضفاف النيل في المعادي"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold">المحافظة *</label>
          <select name="governorate" required className={inputClass}>
            <option value="">اختر المحافظة</option>
            {governorates.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">نوع التطوع *</label>
          <select
            name="type"
            required
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className={inputClass}
          >
            <option value="">اختر النوع</option>
            {eventTypes.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedType === "other" && (
        <div>
          <label className="mb-1 block text-sm font-semibold">حدد نوع التطوع *</label>
          <input
            name="customType"
            required
            placeholder="مثال: ترميم مكتبة"
            className={inputClass}
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-semibold">التاريخ *</label>
          <input name="date" type="date" required className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">الوقت *</label>
          <input name="time" type="time" required className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold">
            الحد الأقصى للعدد (اختياري)
          </label>
          <input
            name="maxNum"
            type="number"
            min={1}
            placeholder="اتركه فارغاً لعدد مفتوح"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">مكان التجمع *</label>
        <input
          name="location"
          required
          placeholder="العنوان أو نقطة التجمع التفصيلية"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">تفاصيل الفعالية *</label>
        <textarea
          name="description"
          rows={4}
          required
          placeholder="اشرح هدف المبادرة وما سيقوم به المتطوعون..."
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">
          الأدوات والمستلزمات المطلوبة من المتطوع
        </label>
        <input
          name="essentials"
          placeholder="مثال: زجاجة مياه، قبعة شمس، حذاء مريح"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold">
          صور المكان قبل التطوع (بحد أقصى 3 صور)
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          سيتم ضغط الصور تلقائياً قبل الرفع. الصورة الأولى ستظهر كغلاف للفعالية.
        </p>

        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {previews.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`معاينة ${i + 1}`}
                className="h-24 w-full rounded-xl border border-zinc-200 object-cover dark:border-zinc-700"
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
      >
        {loading ? statusText || "جاري النشر..." : "نشر الفرصة التطوعية"}
      </button>
    </form>
  );
}