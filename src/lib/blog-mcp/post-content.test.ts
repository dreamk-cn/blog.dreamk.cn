import { describe, expect, it } from "vitest";
import {
  assertPostContentUpdate,
  isTruncatedContentOverwrite,
  slicePostContent,
} from "./post-content";

describe("slicePostContent", () => {
  it("marks long content as truncated and reports full length", () => {
    const content = "a".repeat(7000);
    const slice = slicePostContent(content);

    expect(slice.truncated).toBe(true);
    expect(slice.contentLength).toBe(7000);
    expect(slice.contentReturnedLength).toBe(6000);
    expect(slice.content).toHaveLength(6000);
  });

  it("supports paging without pretending the slice is the full article", () => {
    const content = "abcdefghij";
    const slice = slicePostContent(content, { offset: 4, limit: 3 });

    expect(slice.content).toBe("efg");
    expect(slice.truncated).toBe(true);
    expect(slice.contentOffset).toBe(4);
    expect(slice.contentLength).toBe(10);
  });
});

describe("assertPostContentUpdate", () => {
  it("rejects truncated overwrite of the original article", () => {
    const current = "hello world, this is the rest";
    expect(isTruncatedContentOverwrite(current, "hello world")).toBe(true);

    const result = assertPostContentUpdate({
      currentContent: current,
      nextContent: "hello world",
      contentLength: current.length,
    });

    expect(result).toEqual({
      error: "检测到截断正文回写。truncated 为 true 时禁止传 content 整篇覆盖，请先按分页读完全文",
    });
  });

  it("rejects stale contentLength", () => {
    const result = assertPostContentUpdate({
      currentContent: "abcdef",
      nextContent: "abcdef!",
      contentLength: 3,
    });

    expect(result).toEqual({
      error: "正文长度已变化，请重新读取文章后再更新",
    });
  });
});
