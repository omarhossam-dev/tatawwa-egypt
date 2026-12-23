"use server";

import { and, eq } from "drizzle-orm";
import { db } from "../db";
import { activationRequests } from "../db/schema";
import { requireUser } from "../lib/session";

export async function createActivationRequestAfterVerify() {
  // 1. Always verify the user on the server first (never trust the client)
  const currentUser = await requireUser();

  if (!currentUser.emailVerified) {
    return { ok: false, error: "يجب تأكيد البريد الإلكتروني أولاً" };
  }

  // 2. Check if a pending or approved request already exists for this organizer
  const existing = await db
    .select()
    .from(activationRequests)
    .where(eq(activationRequests.organizerId, currentUser.id))
    .limit(1); // to avoid duplicates
  
  if (existing.length > 0) {
    return { ok: true, requestId: existing[0].id }
  }

  // 3. Create a new pending activation request for the admin to review
  const [inserted] = await db
    .insert(activationRequests)
    .values({
      organizerId: currentUser.id,
      status: "pending",
    })
    .returning();
  
  return { ok: true, requestId: inserted.id }
}