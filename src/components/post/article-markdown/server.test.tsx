import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleMarkdown } from "./server";

describe("article Markdown rendering", () => {
  it("keeps heading anchors, Shiki code, tables, quotes and images alongside native math", async () => {
    const markdown = [
      "## Syntax & layout",
      String.raw`Inline: $x^2$. Plain prices: \$10 and \$20.`,
      "$$\n\\frac{a}{b}\n$$",
      "```ts\nconst price = '$10 and $20';\n```",
      "| Key | Value |\n| --- | --- |\n| A | B |",
      "> A short quotation.",
      "![DreamK mark](/logo.png)",
    ].join("\n\n");
    const html = renderToStaticMarkup(await ArticleMarkdown({ content: markdown }));

    expect(html).toContain('id="syntax--layout"');
    expect(html).toContain("<table");
    expect(html).toContain("<blockquote");
    expect(html).toContain('alt="DreamK mark"');
    expect(html).toContain('data-language="ts"');
    expect(html).toContain("--shiki-dark");
    expect(html).toContain("Plain prices: $10 and $20.");
    expect(html.match(/<math\b/g)).toHaveLength(2);
    expect(html).toContain("<mfrac>");
  });
});
