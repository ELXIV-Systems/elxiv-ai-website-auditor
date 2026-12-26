"use server";

import { checkTitle } from "../features/checks/title";
import {
  fetchMessages,
  fetchPage,
  type FetchErrorCode,
} from "../features/fetch/fetchPage";

export type AuditState = {
  url: string;
  error?: string;
  result?: ReturnType<typeof checkTitle>;
};

export async function auditTitle(
  _previous: AuditState,
  formData: FormData,
): Promise<AuditState> {
  const url = String(formData.get("url") ?? "").trim();

  try {
    const page = await fetchPage(url);

    if (page.status >= 400) {
      return { url, error: `The site returned an error (${page.status}).` };
    }
    return { url, result: checkTitle(page.html) };
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    const message = fetchMessages[code as FetchErrorCode];

    return { url, error: message ?? "Something went wrong. Please try again." };
  }
}
