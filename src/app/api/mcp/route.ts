import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { consumeMcpRateLimit } from "@/lib/cache";
import { isMcpEnabled, readBearerToken, verifyMcpToken } from "@/lib/blog-mcp/auth";
import { createBlogMcpServer } from "@/lib/blog-mcp/server";
import { getRequestIp } from "@/lib/request-ip";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

function jsonRpcError(status: number, message: string, headers?: HeadersInit) {
  return Response.json(
    {
      jsonrpc: "2.0",
      error: { code: -32001, message },
      id: null,
    },
    { status, headers },
  );
}

function methodNotAllowed() {
  return Response.json(
    {
      jsonrpc: "2.0",
      error: { code: -32000, message: "无状态 MCP 仅支持 POST" },
      id: null,
    },
    { status: 405, headers: { Allow: "POST" } },
  );
}

export async function POST(request: Request) {
  if (!isMcpEnabled()) {
    return jsonRpcError(503, "MCP 未启用");
  }

  const rate = await consumeMcpRateLimit(getRequestIp(request));
  if (!rate.ok) {
    return jsonRpcError(429, "请求过于频繁", {
      "Retry-After": String(Math.ceil(rate.retryAfterSec)),
    });
  }

  if (!verifyMcpToken(readBearerToken(request))) {
    return jsonRpcError(401, "未授权", {
      "WWW-Authenticate": 'Bearer realm="mcp"',
    });
  }

  const server = createBlogMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);

  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

export { methodNotAllowed as GET, methodNotAllowed as DELETE };
