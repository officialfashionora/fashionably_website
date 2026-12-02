import crypto from "node:crypto";

export const EDITOR_SESSION_COOKIE = "editor_session";
export const EDITOR_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export function createEditorSession(username: string, expiresAt: number) {
  const sessionData = `${username}:${expiresAt}`;
  const signature = crypto
    .createHmac("sha256", process.env.SESSION_SECRET || "")
    .update(sessionData)
    .digest("hex");

  return `${sessionData}:${signature}`;
}

export function verifyEditorSession(token: unknown) {
  const sessionSecret = process.env.SESSION_SECRET;
  const savedUsername = process.env.EDITOR_USERNAME;

  if (typeof token !== "string" || !sessionSecret || !savedUsername) {
    return false;
  }

  const parts = token.split(":");
  if (parts.length !== 3) {
    return false;
  }

  const [username, expiration, receivedSignature] = parts;
  const expiresAt = Number(expiration);

  if (
    username !== savedUsername ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Date.now() ||
    !/^[a-f0-9]{64}$/i.test(receivedSignature)
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", sessionSecret)
    .update(`${username}:${expiration}`)
    .digest();
  const providedSignature = Buffer.from(receivedSignature, "hex");

  return (
    providedSignature.length === expectedSignature.length &&
    crypto.timingSafeEqual(providedSignature, expectedSignature)
  );
}
