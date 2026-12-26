import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";
import { fetchPage } from "./fetchPage";

const page = (body: string) => async () =>
  Object.assign(Readable.from([Buffer.from(body)]), {
    statusCode: 200,
    headers: {},
  }) as unknown as IncomingMessage;

describe("fetchPage", () => {
  it("returns the page HTML", async () => {
    const result = await fetchPage("https://example.com", page("<h1>Hi</h1>"));

    expect(result.html).toBe("<h1>Hi</h1>");
  });

  it("rejects a page that is too large", async () => {
    const huge = "a".repeat(2 * 1024 * 1024 + 1);

    await expect(fetchPage("https://example.com", page(huge))).rejects.toThrow(
      "TOO_LARGE",
    );
  });

  it("stops a slow site", async () => {
    const slow = (_url: URL, signal?: AbortSignal) =>
      new Promise<IncomingMessage>((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(signal.reason));
      });

    await expect(fetchPage("https://example.com", slow, 50)).rejects.toThrow(
      "TIMEOUT",
    );
  });

  it("reports an unreachable site", async () => {
    const down = async () => {
      throw new Error("ENOTFOUND");
    };

    await expect(fetchPage("https://example.com", down)).rejects.toThrow(
      "UNREACHABLE",
    );
  });
});
