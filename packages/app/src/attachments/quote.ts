import type { AgentAttachment } from "@getpaseo/protocol/messages";
import type { QuoteComposerAttachment } from "@/attachments/types";

/** Caps keep one quoted reply, and one message's set of them, bounded. */
export const QUOTE_MAX_CHARS = 8_000;
export const QUOTE_NOTE_MAX_CHARS = 4_000;
export const QUOTE_MAX_PER_MESSAGE = 20;

const TRUNCATION_MARKER = "\n… [quote truncated]";

/** A fence longer than any backtick run in the text, so the quote cannot close it. */
export function quoteFence(text: string): string {
  let longest = 0;
  for (const run of text.match(/`+/g) ?? []) {
    longest = Math.max(longest, run.length);
  }
  return "`".repeat(Math.max(3, longest + 1));
}

export function truncateQuote(text: string, max = QUOTE_MAX_CHARS): string {
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - TRUNCATION_MARKER.length))}${TRUNCATION_MARKER}`;
}

/**
 * The text an agent receives for one quoted reply. The passage is fenced so a
 * line inside it cannot pose as the user's own words or as a delimiter.
 */
export function formatQuoteForPrompt(input: { quote: string; note: string }): string {
  const quote = truncateQuote(input.quote);
  const fence = quoteFence(quote);
  const lines = ["The user is replying to this quoted passage:", "", fence, quote, fence];
  const note = input.note.trim().slice(0, QUOTE_NOTE_MAX_CHARS);
  if (note.length > 0) {
    lines.push("", "The user's note on that passage:", note);
  }
  return lines.join("\n");
}

export function quoteAttachmentToAgentAttachment(
  attachment: QuoteComposerAttachment,
): Extract<AgentAttachment, { type: "text" }> {
  return {
    type: "text",
    mimeType: "text/plain",
    title: "Quoted reply",
    text: formatQuoteForPrompt(attachment),
  };
}
