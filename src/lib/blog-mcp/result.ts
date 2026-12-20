import { Prisma } from "@/generated/prisma";

export function mcpText(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

export function mcpError(message: string) {
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: message }],
  };
}

export function mcpCaughtError(err: unknown) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return mcpError("数据已存在，请更换后重试");
    if (err.code === "P2025") return mcpError("关联资源不存在");
    if (err.code === "P2003") return mcpError("存在关联数据，无法操作");
  }
  const message = err instanceof Error ? err.message : "工具执行失败";
  return mcpError(message);
}

export function toIso(value: Date | string | null | undefined) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  return value;
}
