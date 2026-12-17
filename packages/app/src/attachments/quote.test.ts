import { describe, expect, it } from "vitest";
import {
  QUOTE_MAX_CHARS,
  formatQuoteForPrompt,
  quoteAttachmentToAgentAttachment,
  quoteFence,
  truncateQuote,
} from "./quote";

describe("quoted replies", () => {
  it("fences a quote longer than any backtick run inside it", () => {
    const quote = "```ts\nconst x = 1;\n```";
    expect(quoteFence(quote)).toBe("````");
    const text = formatQuoteForPrompt({ quote, note: "why?" });
    expect(text).toContain("````\n```ts");
    expect(text).toContain("The user's note on that passage:\nwhy?");
  });

  it("omits the note section when the note is empty", () => {
    const text = formatQuoteForPrompt({ quote: "quoted", note: "  " });
    expect(text).not.toContain("note on that passage");
  });

  it("truncates a quote over the cap", () => {
    const text = truncateQuote("a".repeat(QUOTE_MAX_CHARS + 100));
    expect(text.length).toBe(QUOTE_MAX_CHARS);
    expect(text).toContain("[quote truncated]");
  });

  it("converts a quoted reply into a text attachment", () => {
    const attachment = { kind: "quote" as const, id: "q1", quote: "hello", note: "world" };
    expect(quoteAttachmentToAgentAttachment(attachment)).toMatchObject({
      type: "text",
      mimeType: "text/plain",
      title: "Quoted reply",
    });
  });
});
