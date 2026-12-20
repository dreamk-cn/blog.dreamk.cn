import {
  consumeFixedWindowRateLimit,
  readRateLimitEnvInt,
  type FixedWindowRateLimitResult,
} from "./fixed-window-rate-limit";

export const MCP_RATE_CACHE_KEY_PREFIX = "ratelimit:mcp:v1:";

function mcpRateKey(ip: string | null): string {
  const safe = ip?.trim() || "unknown";
  return `${MCP_RATE_CACHE_KEY_PREFIX}${safe}`;
}

/** MCP 应用层兜底限流：同一 IP 在窗口内超过上限则拒绝 */
export async function consumeMcpRateLimit(
  ip: string | null,
): Promise<FixedWindowRateLimitResult> {
  return consumeFixedWindowRateLimit({
    key: mcpRateKey(ip),
    limit: readRateLimitEnvInt("MCP_RATE_MAX", 120),
    windowSec: readRateLimitEnvInt("MCP_RATE_WINDOW_SEC", 60, 1),
  });
}
