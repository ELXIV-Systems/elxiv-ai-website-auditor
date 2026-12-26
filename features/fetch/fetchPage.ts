import { followRedirects, sendRequest } from "./followRedirects";

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 2 * 1024 * 1024;

export const fetchMessages = {
  MISSING_PROTOCOL: "Start the address with http:// or https://.",
  UNSUPPORTED_PROTOCOL: "Only http and https addresses are supported.",
  MALFORMED: "This address is not valid.",
  PRIVATE_ADDRESS: "Internal addresses cannot be audited.",
  TOO_MANY_REDIRECTS: "This page redirects too many times.",
  TIMEOUT: "The site took too long to respond.",
  TOO_LARGE: "This page is too large to audit.",
  UNREACHABLE: "The site could not be reached.",
};

export type FetchErrorCode = keyof typeof fetchMessages;

async function readBody(body: AsyncIterable<Buffer>, maxBytes: number) {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of body) {
    size += chunk.length;
    if (size > maxBytes) throw new Error("TOO_LARGE");
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

export async function fetchPage(
  input: string,
  send = sendRequest,
  timeoutMs = TIMEOUT_MS,
) {
  const signal = AbortSignal.timeout(timeoutMs);

  try {
    const { url, response } = await followRedirects(input, (next) =>
      send(next, signal),
    );
    const html = await readBody(response, MAX_BYTES);
    const { statusCode = 0, headers } = response;

    return { url, status: statusCode, headers, html };
  } catch (error) {
    if (signal.aborted) throw new Error("TIMEOUT", { cause: error });

    const code = error instanceof Error ? error.message : "";
    if (code in fetchMessages) throw error;

    throw new Error("UNREACHABLE", { cause: error });
  }
}
