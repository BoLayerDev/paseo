import { describe, expect, it } from "vitest";
import { splitComposerAttachmentsForSubmit } from "./submit";

describe("splitComposerAttachmentsForSubmit", () => {
  it("turns quoted replies into text attachments in order", () => {
    const result = splitComposerAttachmentsForSubmit([
      { kind: "quote", id: "q1", quote: "quoted passage", note: "my note" },
      { kind: "quote", id: "q2", quote: "second passage", note: "" },
    ]);

    expect(result.images).toEqual([]);
    expect(result.attachments).toHaveLength(2);
    expect(result.attachments[0]).toMatchObject({ type: "text", title: "Quoted reply" });
    if (result.attachments[0]?.type === "text") {
      expect(result.attachments[0].text).toContain("quoted passage");
      expect(result.attachments[0].text).toContain("my note");
    }
    if (result.attachments[1]?.type === "text") {
      expect(result.attachments[1].text).toContain("second passage");
    }
  });
});
