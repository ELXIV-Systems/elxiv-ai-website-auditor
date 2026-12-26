import { describe, expect, it } from "vitest";
import { auditTitle } from "./actions";

const submit = (url: string) => {
  const formData = new FormData();
  formData.set("url", url);

  return auditTitle({ url: "" }, formData);
};

describe("auditTitle", () => {
  it.each([
    ["example.com", "Start the address with http:// or https://."],
    ["http://localhost", "Internal addresses cannot be audited."],
  ])("explains why %s is rejected", async (url, error) => {
    expect(await submit(url)).toEqual({ url, error });
  });
});
