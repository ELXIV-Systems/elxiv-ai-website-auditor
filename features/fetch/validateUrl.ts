import { BlockList, isIP } from "node:net";

export type UrlError =
  "MISSING_PROTOCOL" | "UNSUPPORTED_PROTOCOL" | "MALFORMED" | "PRIVATE_ADDRESS";

export type UrlResult = { ok: true; url: URL } | { ok: false; error: UrlError };

const blockedIPv4 = new BlockList();
const blockedRanges: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];
for (const [network, prefix] of blockedRanges) {
  blockedIPv4.addSubnet(network, prefix, "ipv4");
}

const publicIPv6 = new BlockList();
publicIPv6.addSubnet("2000::", 3, "ipv6");

const reservedIPv6 = new BlockList();
reservedIPv6.addSubnet("2001::", 32, "ipv6");
reservedIPv6.addSubnet("2001:db8::", 32, "ipv6");
reservedIPv6.addSubnet("2002::", 16, "ipv6");

export function isPublicIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return !blockedIPv4.check(ip, "ipv4");
  if (version === 6) {
    return publicIPv6.check(ip, "ipv6") && !reservedIPv6.check(ip, "ipv6");
  }
  return false;
}

function isPublicHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (isIP(host)) return isPublicIp(host);
  if (!host.includes(".")) return false;
  return !/\.(localhost|local|internal)$/.test(host);
}

export function validateUrl(input: string): UrlResult {
  const value = input.trim();

  if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return { ok: false, error: "MISSING_PROTOCOL" };
  }
  if (!/^https?:/i.test(value)) {
    return { ok: false, error: "UNSUPPORTED_PROTOCOL" };
  }
  if (!/^https?:\/\/[^/]/i.test(value)) {
    return { ok: false, error: "MALFORMED" };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "MALFORMED" };
  }

  if (url.username || url.password) return { ok: false, error: "MALFORMED" };
  if (!isPublicHost(url.hostname)) {
    return { ok: false, error: "PRIVATE_ADDRESS" };
  }

  return { ok: true, url };
}
