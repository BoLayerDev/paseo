import { beforeEach, describe, expect, it } from "vitest";
import { useQuoteDraftStore } from "./quote-draft-store";

describe("quote draft store", () => {
  beforeEach(() => useQuoteDraftStore.setState({ pendingByAgent: {} }));

  it("keeps one pending quote per agent", () => {
    const { open } = useQuoteDraftStore.getState();
    open("a", { quote: "one" });
    open("b", { quote: "two" });
    open("a", { quote: "three" });

    expect(useQuoteDraftStore.getState().pendingByAgent.a?.quote).toBe("three");
    expect(useQuoteDraftStore.getState().pendingByAgent.b?.quote).toBe("two");
  });

  it("closes only the named agent", () => {
    const store = useQuoteDraftStore.getState();
    store.open("a", { quote: "one" });
    store.open("b", { quote: "two" });
    store.close("a");

    expect(useQuoteDraftStore.getState().pendingByAgent.a).toBeUndefined();
    expect(useQuoteDraftStore.getState().pendingByAgent.b?.quote).toBe("two");
  });
});
