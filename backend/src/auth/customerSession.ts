import crypto from "node:crypto";

export const CUSTOMER_SESSION_COOKIE = "customer_session";
export const CUSTOMER_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MINIMUM_SESSION_SECRET_LENGTH = 32;

function getSessionSecret() {
    const sourceSecret =
        process.env.CUSTOMER_SESSION_SECRET || process.env.SESSION_SECRET;
    if (
        !sourceSecret ||
        sourceSecret.length < MINIMUM_SESSION_SECRET_LENGTH
    ) {
        return null;
    }

    return crypto
        .createHmac("sha256", sourceSecret)
        .update("fashionora:customer-session:v1")
        .digest("hex");
}

export function isCustomerSessionConfigured() {
    return getSessionSecret() !== null;
}

export function createCustomerSession(
    customerId: string,
    expiresAt: number
) {
    const secret = getSessionSecret();
    if (!secret) {
        throw new Error("Customer session authentication is not configured.");
    }

    const sessionData = `${customerId}:${expiresAt}`;
    const signature = crypto
        .createHmac("sha256", secret)
        .update(sessionData)
        .digest("hex");

    return `${sessionData}:${signature}`;
}

export function verifyCustomerSession(token: unknown, now = Date.now()) {
    const secret = getSessionSecret();
    if (typeof token !== "string" || !secret) {
        return null;
    }

    const parts = token.split(":");
    if (parts.length !== 3) {
        return null;
    }

    const [customerId, expiration, receivedSignature] = parts;
    const expiresAt = Number(expiration);
    if (
        !/^[a-f0-9]{24}$/i.test(customerId) ||
        !Number.isSafeInteger(expiresAt) ||
        expiresAt <= now ||
        !/^[a-f0-9]{64}$/i.test(receivedSignature)
    ) {
        return null;
    }

    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${customerId}:${expiration}`)
        .digest();
    const providedSignature = Buffer.from(receivedSignature, "hex");

    if (
        providedSignature.length !== expectedSignature.length ||
        !crypto.timingSafeEqual(providedSignature, expectedSignature)
    ) {
        return null;
    }

    return { customerId, expiresAt };
}
