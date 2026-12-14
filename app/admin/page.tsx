import { redirect } from "next/navigation";
import { requireAdmin } from "@/app/lib/session";

export default async function AdminRootPage() {
  await requireAdmin();
  redirect("/admin/requests");
}