import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session?.user ?? null;
}

// 1. Must be logged in (e.g., /settings)
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// 2. Must be logged in + email verified + admin activated (e.g., /events/new)
export async function requireActivatedOrganizer() {
  const user = await requireUser();
  if (!user.emailVerified) redirect("/email-verify");
  if (!user.isActivated) redirect("/settings?reason=not_activated");
  return user;
}

// 3. Must be an Admin (e.g., /admin/*)
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}