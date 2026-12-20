import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { BLOG_MCP_INSTRUCTIONS } from "@/lib/blog-mcp/instructions";
import { registerBlogMcpTools } from "@/lib/blog-mcp/tools";

export function createBlogMcpServer() {
  const server = new McpServer(
    {
      name: "dreamk-blog",
      version: "0.1.0",
    },
    {
      instructions: BLOG_MCP_INSTRUCTIONS,
    },
  );

  registerBlogMcpTools(server);
  return server;
}
