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
