import { createHash, timingSafeEqual } from "crypto";
import { env } from "@/config/env";
import { findActiveAdminByEmail } from "@/services/user-service";

export type McpAdminActor = {
  id: string;
  email: string;
  name: string | null;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest();
}

export function isMcpEnabled() {
  return Boolean(env.mcp?.token);
}

export function readBearerToken(request: Request) {
  const header = request.headers.get("authorization")?.trim();
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function verifyMcpToken(token: string | null) {
  const expected = env.mcp?.token;
  if (!expected || !token) return false;
  return timingSafeEqual(hashToken(token), hashToken(expected));
}

export async function resolveMcpAdminActor(): Promise<
  { ok: true; actor: McpAdminActor } | { ok: false; error: string }
> {
  const adminEmail = env.adminEmail;
  if (!adminEmail) {
    return { ok: false, error: "未配置 ADMIN_EMAIL，无法执行 MCP 写操作" };
  }

  const admin = await findActiveAdminByEmail(adminEmail);
  if (!admin) {
    return { ok: false, error: "ADMIN_EMAIL 未对应有效管理员，无法执行 MCP 写操作" };
  }

  return { ok: true, actor: admin };
}
