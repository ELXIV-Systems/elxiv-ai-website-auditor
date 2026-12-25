import { describe, expect, it } from "vitest";
import { validateUrl } from "./validateUrl";

describe("validateUrl", () => {
  it.each([
    "https://example.com/about",
    "http://example.com",
    "  https://example.com  ",
    "http://8.8.8.8",
    "http://[2606:4700:4700::1111]",
  ])("accepts %s", (input) => {
    expect(validateUrl(input).ok).toBe(true);
  });

  it.each([
    ["example.com", "MISSING_PROTOCOL"],
    ["", "MISSING_PROTOCOL"],
    ["ftp://example.com", "UNSUPPORTED_PROTOCOL"],
    ["file:///etc/hosts", "UNSUPPORTED_PROTOCOL"],
    ["http://", "MALFORMED"],
    ["http:example.com", "MALFORMED"],
    ["https://exa mple.com", "MALFORMED"],
    ["https://user:pass@example.com", "MALFORMED"],
    ["http://localhost:3000", "PRIVATE_ADDRESS"],
    ["http://app.localhost", "PRIVATE_ADDRESS"],
    ["http://intranet", "PRIVATE_ADDRESS"],
    ["http://127.0.0.1", "PRIVATE_ADDRESS"],
    ["http://2130706433", "PRIVATE_ADDRESS"],
    ["http://10.0.0.5", "PRIVATE_ADDRESS"],
    ["http://172.16.0.1", "PRIVATE_ADDRESS"],
    ["http://192.168.1.1", "PRIVATE_ADDRESS"],
    ["http://169.254.169.254", "PRIVATE_ADDRESS"],
    ["http://[::1]", "PRIVATE_ADDRESS"],
    ["http://[fd00::1]", "PRIVATE_ADDRESS"],
    ["http://[::ffff:127.0.0.1]", "PRIVATE_ADDRESS"],
  ])("rejects %s", (input, error) => {
    expect(validateUrl(input)).toEqual({ ok: false, error });
  });
});