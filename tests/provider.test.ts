import { afterEach, describe, expect, it } from "vitest";
import { aiProviderName, requestedAiProvider } from "@/lib/ai/embeddings";
import { complete, providerStatus } from "@/lib/ai/provider";

const saved = { ...process.env };

afterEach(() => {
  process.env = { ...saved };
});

describe("AI provider selection", () => {
  it("defaults to Basic mode with honest labelling", () => {
    delete process.env.AI_PROVIDER;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    expect(aiProviderName()).toBe("basic");
    const status = providerStatus();
    expect(status.label).toBe("Basic mode");
    expect(status.local).toBe(true);
    expect(status.keyMissing).toBe(false);
  });

  it("falls back to Basic mode when a selected provider has no key", () => {
    process.env.AI_PROVIDER = "openai";
    delete process.env.OPENAI_API_KEY;
    expect(requestedAiProvider()).toBe("openai");
    expect(aiProviderName()).toBe("basic");
    expect(providerStatus().keyMissing).toBe(true);
  });

  it("uses OpenRouter when selected with a key", () => {
    process.env.AI_PROVIDER = "openrouter";
    process.env.OPENROUTER_API_KEY = "test-key-not-real";
    expect(aiProviderName()).toBe("openrouter");
    expect(providerStatus().label).toBe("OpenRouter");
  });

  it("answers greetings in Basic mode without inventing citations", async () => {
    process.env.AI_PROVIDER = "basic";
    const result = await complete({
      system: "test",
      prompt: "hi",
      question: "hi",
      contexts: [],
    });
    expect(result.provider).toBe("basic");
    expect(result.local).toBe(true);
    expect(result.citedIds).toEqual([]);
    expect(result.text).toContain("Hello");
  });
});
