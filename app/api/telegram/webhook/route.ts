import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { telegramSubscriptions } from "@/app/db/schema";
import { sendTelegramMessage } from "@/app/lib/telegram";

type TelegramUpdate = {
  message?: {
    chat?: { id?: number | string };
    text?: string;
  };
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as TelegramUpdate;
    const chatId = body.message?.chat?.id ? String(body.message.chat.id) : "";
    const text = (body.message?.text ?? "").trim();

    if (!chatId || !text) {
      return NextResponse.json({ ok: true });
    }

    // Handle /start org_<id> or /start evt_<id>
    if (text.startsWith("/start")) {
      const payload = text.replace("/start", "").trim();

      let targetType: "organizer" | "event" | null = null;
      let targetId = "";

      if (payload.startsWith("org_")) {
        targetType = "organizer";
        targetId = payload.slice(4).trim();
      } else if (payload.startsWith("evt_")) {
        targetType = "event";
        targetId = payload.slice(4).trim();
      }

      if (targetType && targetId) {
        // Avoid duplicate subscriptions for the same chat + target
        const existing = await db
          .select({ id: telegramSubscriptions.id })
          .from(telegramSubscriptions)
          .where(
            and(
              eq(telegramSubscriptions.chatId, chatId),
              eq(telegramSubscriptions.targetType, targetType),
              eq(telegramSubscriptions.targetId, targetId)
            )
          )
          .limit(1);

        if (existing.length === 0) {
          await db.insert(telegramSubscriptions).values({
            chatId,
            targetType,
            targetId,
          });
        }

        const label =
          targetType === "organizer" ? "هذا المنظّم" : "هذه الفعالية";
        await sendTelegramMessage(
          chatId,
          `✅ أهلاً بك في <b>تطوّع مصر</b>!\nتم تفعيل متابعتك لـ <b>${label}</b> وستصلك التحديثات الجديدة هنا مجاناً.\nلإيقاف الإشعارات أرسل /stop`
        );
      } else {
        await sendTelegramMessage(
          chatId,
          `مرحباً بك في بوت <b>تطوّع مصر</b> 🌱\nاختر أي منظّم أو فعالية من الموقع واضغط على زر المتابعة لتصلك التحديثات فوراً.`
        );
      }
    } else if (text === "/stop") {
      await db
        .delete(telegramSubscriptions)
        .where(eq(telegramSubscriptions.chatId, chatId));

      await sendTelegramMessage(
        chatId,
        `تم إلغاء جميع اشتراكاتك في إشعارات <b>تطوّع مصر</b>.`
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Telegram webhook error:", err);
    return NextResponse.json({ ok: true });
  }
}