"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { completeEvent, updateEvent } from "@/app/actions/events";

type EventEditable = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  essentials: string | null;
  maxNum: number | null;
  isDone: boolean;
};

export default function OwnerEventControls({ event }: { event: EventEditable }) {
  const router = useRouter();
  const [mode, setMode] = useState<"none" | "edit" | "complete">("none");
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");

  // Complete form state
  const [attendanceCount, setAttendanceCount] = useState("");
  const [afterNotes, setAfterNotes] = useState("");
  const [afterFiles, setAfterFiles] = useState<File[]>([]);

  const inputClass =
    "w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const rawMax = String(fd.get("maxNum") ?? "").trim();

    const res = await updateEvent({
      eventId: event.id,
      title: String(fd.get("title") ?? ""),
      description: String(fd.get("description") ?? ""),
      date: String(fd.get("date") ?? ""),
      time: String(fd.get("time") ?? ""),
      location: String(fd.get("location") ?? ""),
      essentials: String(fd.get("essentials") ?? ""),
      maxNum: rawMax ? Number(rawMax) : null,
    });

    setLoading(false);
    if (!res.ok) {
      setError(res.error || "تعذر حفظ التعديلات.");
      return;
    }

    setMode("none");
    router.refresh();
  }

  async function handleCompleteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < afterFiles.length; i++) {
        setStatusText(`جاري ضغط ورفع الصورة ${i + 1} من ${afterFiles.length}...`);
        const compressed = await imageCompression(afterFiles[i], {
          maxSizeMB: 0.4,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
        });

        const uploadFd = new FormData();
        uploadFd.append("file", compressed);
        uploadFd.append("folder", "tatawwa/events/after");

        const res = await fetch("/api/upload", { method: "POST", body: uploadFd });
        if (!res.ok) throw new Error("فشل رفع إحدى صور الإنجاز.");

        const { url } = (await res.json()) as { url: string };
        uploadedUrls.push(url);
      }

      setStatusText("جاري حفظ النتيجة وإرسال إشعار تيليجرام...");
      const res = await completeEvent({
        eventId: event.id,
        attendanceCount: Number(attendanceCount),
        afterImages: uploadedUrls,
        afterNotes,
      });

      if (!res.ok) {
        setError(res.error || "تعذر إتمام الفعالية.");
        setLoading(false);
        setStatusText("");
        return;
      }

      setMode("none");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
      setLoading(false);
      setStatusText("");
    }
  }

  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
            إدارة الفعالية (خاص بالمنظّم)
          </h2>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
            أي تحديث هنا سيصل تلقائياً للمتابعين على بوت تيليجرام.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === "edit" ? "none" : "edit")}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {mode === "edit" ? "إلغاء التعديل" : "تعديل التفاصيل ✏️"}
          </button>

          {!event.isDone && (
            <button
              type="button"
              onClick={() => setMode(mode === "complete" ? "none" : "complete")}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {mode === "complete" ? "إلغاء" : "توثيق إتمام الفعالية ✅"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </p>
      )}

      {mode === "edit" && (
        <form onSubmit={handleEditSubmit} className="mt-4 space-y-3 border-t border-emerald-200/70 pt-4 dark:border-emerald-900/50">
          <input name="title" defaultValue={event.title} required className={inputClass} />
          <textarea name="description" rows={3} defaultValue={event.description} required className={inputClass} />
          <div className="grid gap-3 sm:grid-cols-3">
            <input name="date" type="date" defaultValue={event.date} required className={inputClass} />
            <input name="time" type="time" defaultValue={event.time} required className={inputClass} />
            <input name="maxNum" type="number" min={1} defaultValue={event.maxNum ?? ""} placeholder="عدد مفتوح" className={inputClass} />
          </div>
          <input name="location" defaultValue={event.location} required className={inputClass} />
          <input name="essentials" defaultValue={event.essentials ?? ""} placeholder="المستلزمات المطلوبة" className={inputClass} />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
        </form>
      )}

      {mode === "complete" && (
        <form onSubmit={handleCompleteSubmit} className="mt-4 space-y-3 border-t border-emerald-200/70 pt-4 dark:border-emerald-900/50">
          <div>
            <label className="mb-1 block text-xs font-bold">عدد المتطوعين الذين حضروا *</label>
            <input
              type="number"
              min={1}
              required
              value={attendanceCount}
              onChange={(e) => setAttendanceCount(e.target.value)}
              placeholder="مثال: 25"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">صور المكان بعد التطوع (تظهر في صفحة الإحصائيات)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setAfterFiles(Array.from(e.target.files ?? []).slice(0, 6))}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">ملاحظات إضافية (اختياري)</label>
            <textarea
              rows={3}
              value={afterNotes}
              onChange={(e) => setAfterNotes(e.target.value)}
              placeholder="مثال: تم جمع 18 كيس قمامة وزراعة 40 شجرة..."
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? statusText || "جاري الحفظ..." : "اعتماد إتمام الفعالية ✅"}
          </button>
        </form>
      )}
    </section>
  );
}