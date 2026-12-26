import { get as httpGet, type IncomingMessage } from "node:http";
import { get as httpsGet } from "node:https";
import { createSafeLookup } from "./safeLookup";
import { validateUrl } from "./validateUrl";

const MAX_REDIRECTS = 5;
const REDIRECT_CODES = [301, 302, 303, 307, 308];

type Reply = Pick<IncomingMessage, "statusCode" | "headers" | "destroy">;

export function sendRequest(
  url: URL,
  signal?: AbortSignal,
): Promise<IncomingMessage> {
  const get = url.protocol === "https:" ? httpsGet : httpGet;
  const options = { lookup: createSafeLookup(), signal };

  return new Promise((resolve, reject) => {
    get(url, options, resolve).on("error", reject);
  });
}

export async function followRedirects<T extends Reply = IncomingMessage>(
  input: string,
  send = ((url: URL) => sendRequest(url)) as unknown as (
    url: URL,
  ) => Promise<T>,
) {
  let current = input;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const checked = validateUrl(current);
    if (!checked.ok) throw new Error(checked.error);

    const response = await send(checked.url);
    const location = response.headers.location;
    const isRedirect = REDIRECT_CODES.includes(response.statusCode ?? 0);

    if (!isRedirect || !location) return { url: checked.url, response };

    response.destroy();
    current = new URL(location, checked.url).href;
  }

  throw new Error("TOO_MANY_REDIRECTS");
}
