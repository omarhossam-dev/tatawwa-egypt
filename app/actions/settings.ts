"use server";

import { eq } from "drizzle-orm";
import { db } from "../db";
import { activationRequests } from "../db/schema";
import { requireUser } from "../lib/session";

export async function submitAccountRequest(params: {
  type: "change_email" | "delete_account";
  details?: string;
}) {
  const currentUser = await requireUser();
  const cleanDetails = params.details?.trim() || "";

  if (params.type === "change_email" && !cleanDetails.includes("@")) {
    return { ok: false, error: "يرجى إدخال البريد الإلكتروني الجديد بشكل صحيح." };
  }

  const note =
    params.type === "change_email"
      ? `طلب تغيير البريد الإلكتروني إلى: ${cleanDetails}`
      : `طلب حذف الحساب${cleanDetails ? ` — السبب: ${cleanDetails}` : ""}`;

  await db
    .insert(activationRequests)
    .values({
      organizerId: currentUser.id,
      status: "pending",
      adminNote: note,
    });

  return { ok: true };
}