import { lookup } from "node:dns/promises";
import type { LookupFunction } from "node:net";
import { isPublicIp } from "./validateUrl";

type Address = { address: string; family: number };
type Resolver = (hostname: string) => Promise<Address[]>;

const askDns: Resolver = (hostname) => lookup(hostname, { all: true });

export async function resolvePublic(hostname: string, resolve = askDns) {
  const addresses = await resolve(hostname);
  const allPublic = addresses.every((item) => isPublicIp(item.address));

  if (addresses.length === 0 || !allPublic) {
    throw new Error("PRIVATE_ADDRESS");
  }
  return addresses;
}

export function createSafeLookup(resolve = askDns): LookupFunction {
  return (hostname, options, callback) => {
    resolvePublic(hostname, resolve).then(
      (addresses) => {
        if (options.all) callback(null, addresses);
        else callback(null, addresses[0].address, addresses[0].family);
      },
      (error) => callback(error, "", 0),
    );
  };
}

export function createSafeLookup(resolve = askDns): LookupFunction {
  return (hostname, options, callback) => {
    resolvePublic(hostname, resolve).then(
      (addresses) => {
        if (options.all) callback(null, addresses);
        else callback(null, addresses[0].address, addresses[0].family);
      },
      (error) => callback(error, "", 0),
    );
  };
}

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
