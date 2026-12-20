export const MCP_POST_CONTENT_PAGE_SIZE = 6000;
export const MCP_POST_CONTENT_PAGE_MAX = 8000;
export const MCP_POST_CONTENT_FULL_MAX = 40000;

export type PostContentSlice = {
  content: string;
  truncated: boolean;
  contentLength: number;
  contentOffset: number;
  contentReturnedLength: number;
};

export function slicePostContent(
  content: string | null | undefined,
  options?: {
    offset?: number;
    limit?: number;
    includeFullContent?: boolean;
  },
): PostContentSlice {
  const full = content ?? "";
  const contentLength = full.length;
  const offset = Math.max(0, Math.floor(options?.offset ?? 0));
  const requestedLimit = options?.includeFullContent
    ? MCP_POST_CONTENT_FULL_MAX
    : Math.min(
        Math.max(1, Math.floor(options?.limit ?? MCP_POST_CONTENT_PAGE_SIZE)),
        MCP_POST_CONTENT_PAGE_MAX,
      );
  const limit = options?.includeFullContent
    ? MCP_POST_CONTENT_FULL_MAX
    : requestedLimit;
  const slice = full.slice(offset, offset + limit);

  return {
    content: slice,
    truncated: offset > 0 || offset + slice.length < contentLength,
    contentLength,
    contentOffset: offset,
    contentReturnedLength: slice.length,
  };
}

/** 截断稿回写：传入正文是当前全文的真前缀，且更短 */
export function isTruncatedContentOverwrite(current: string, incoming: string) {
  return incoming.length < current.length && current.startsWith(incoming);
}

export function assertPostContentUpdate(input: {
  currentContent: string;
  nextContent: string;
  contentLength?: number;
}) {
  if (input.contentLength === undefined) {
    return { error: "更新正文时必须提供读取时的 contentLength" as const };
  }
  if (input.contentLength !== input.currentContent.length) {
    return { error: "正文长度已变化，请重新读取文章后再更新" as const };
  }
  if (isTruncatedContentOverwrite(input.currentContent, input.nextContent)) {
    return {
      error: "检测到截断正文回写。truncated 为 true 时禁止传 content 整篇覆盖，请先按分页读完全文" as const,
    };
  }
  return { ok: true as const };
}
