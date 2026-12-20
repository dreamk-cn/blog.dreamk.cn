import { describe, expect, it } from "vitest";
import { extractMarkdownImageUrls } from "./markdown-images";

describe("extractMarkdownImageUrls", () => {
  it("collects markdown and html image urls", () => {
    const content = [
      "intro",
      "![cover](https://cdn.example.com/a.png)",
      '<img src="https://cdn.example.com/b.jpg" alt="b" />',
      "![again](https://cdn.example.com/a.png)",
    ].join("\n");

    expect(extractMarkdownImageUrls(content)).toEqual([
      "https://cdn.example.com/a.png",
      "https://cdn.example.com/b.jpg",
    ]);
  });
});
