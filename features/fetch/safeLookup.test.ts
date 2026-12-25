import { get } from "node:http";
import { describe, expect, it } from "vitest";
import { createSafeLookup, resolvePublic } from "./safeLookup";

const fakeDns =
  (...ips: string[]) =>
  async () =>
    ips.map((address) => ({ address, family: 4 }));

describe("resolvePublic", () => {
  it("accepts a public address", async () => {
    const result = await resolvePublic("site.test", fakeDns("8.8.8.8"));
    expect(result).toEqual([{ address: "8.8.8.8", family: 4 }]);
  });

  it.each([[["127.0.0.1"]], [["8.8.8.8", "10.0.0.1"]], [[]]])(
    "rejects %j",
    async (ips) => {
      await expect(resolvePublic("site.test", fakeDns(...ips))).rejects.toThrow(
        "PRIVATE_ADDRESS",
      );
    },
  );
});

describe("createSafeLookup", () => {
  it("stops a real request to a private address", async () => {
    const lookup = createSafeLookup(fakeDns("127.0.0.1"));
    const error = await new Promise<Error>((done) => {
      get("http://site.test", { lookup }).on("error", done);
    });
    expect(error.message).toBe("PRIVATE_ADDRESS");
  });
});
