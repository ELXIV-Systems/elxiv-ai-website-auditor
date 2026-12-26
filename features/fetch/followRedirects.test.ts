import { describe, expect, it } from "vitest";
import { followRedirects } from "./followRedirects";

const reply = (statusCode: number, location?: string) => ({
  statusCode,
  headers: { location },
  destroy: () => undefined as never,
});

const fakeSite =
  (pages: Record<string, ReturnType<typeof reply>>) => async (url: URL) =>
    pages[url.href];

describe("followRedirects", () => {
  it("follows a relative redirect", async () => {
    const site = fakeSite({
      "https://example.com/": reply(301, "/home"),
      "https://example.com/home": reply(200),
    });

    const result = await followRedirects("https://example.com", site);

    expect(result.url.href).toBe("https://example.com/home");
  });

  it("rejects a redirect to an internal address", async () => {
    const site = fakeSite({
      "https://example.com/": reply(302, "http://127.0.0.1/admin"),
    });

    await expect(followRedirects("https://example.com", site)).rejects.toThrow(
      "PRIVATE_ADDRESS",
    );
  });

  it("stops an endless redirect loop", async () => {
    const site = fakeSite({
      "https://example.com/": reply(302, "https://example.com/"),
    });

    await expect(followRedirects("https://example.com", site)).rejects.toThrow(
      "TOO_MANY_REDIRECTS",
    );
  });
});
