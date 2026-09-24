import "server-only";
import { getDb, schema } from "@/db/client";
import type { SessionUser } from "./auth";

/** Records an admin action in the activity log. Never throws. */
export async function audit(
  user: SessionUser | null,
  action: "create" | "update" | "delete" | "status" | "login" | "upload" | "publish" | "trash" | "restore",
  entity: string,
  entityId: string | null,
  summary?: string,
) {
  try {
    const db = await getDb();
    await db.insert(schema.auditLog).values({
      userId: user?.id ?? null,
      userName: user?.name ?? null,
      action,
      entity,
      entityId,
      summary: summary?.slice(0, 300) ?? null,
    });
  } catch (err) {
    console.error("[audit]", err);
  }
}
