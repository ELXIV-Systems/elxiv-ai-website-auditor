import { describe, expect, it } from "vitest";
import { checkTitle } from "./title";

describe("checkTitle", () => {
  it("reads the page title", () => {
    const result = checkTitle("<head><title> My Shop </title></head>");

    expect(result.pageTitle).toBe("My Shop");
    expect(result.findings).toEqual([]);
  });

  it.each([
    "<head></head>",
    "<head><title>   </title></head>",
    "<body><svg><title>Icon</title></svg></body>",
  ])("reports a missing title in %s", (html) => {
    const result = checkTitle(html);

    expect(result.findings[0].title).toBe("Page has no title");
  });
});
