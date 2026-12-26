import { load } from "cheerio";

export type Finding = {
  category: "seo";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  evidence: string;
  fix: string;
};

export function checkTitle(html: string) {
  const $ = load(html);
  const pageTitle = $("head > title").first().text().trim();
  const findings: Finding[] = [];

  if (!pageTitle) {
    findings.push({
      category: "seo",
      severity: "high",
      title: "Page has no title",
      evidence: "No <title> text was found in <head>.",
      fix: "Add a short, descriptive <title> inside <head>.",
    });
  }

  return { pageTitle, findings };
}
