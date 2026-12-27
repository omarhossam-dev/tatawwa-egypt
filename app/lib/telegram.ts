import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { telegramSubscriptions } from "@/app/db/schema";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

export async function sendTelegramMessage(chatId: string, text: string) {
  if (!BOT_TOKEN) return; // Skip silently in local dev if token isn't set yet

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
  });
}

export async function notifySubscribers(params: {
  targetType: "organizer" | "event";
  targetId: string;
  message: string;
}) {
  const subs = await db
    .select({ chatId: telegramSubscriptions.chatId })
    .from(telegramSubscriptions)
    .where(
      and(
        eq(telegramSubscriptions.targetType, params.targetType),
        eq(telegramSubscriptions.targetId, params.targetId)
      )
    );

  // Send in parallel without blocking the main request if one fails
  await Promise.allSettled(
    subs.map((sub) => sendTelegramMessage(sub.chatId, params.message))
  );
}