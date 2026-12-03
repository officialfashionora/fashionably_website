import crypto from "node:crypto";

export const INFLUENCER_SESSION_COOKIE = "influencer_session";
export const INFLUENCER_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MINIMUM_SESSION_SECRET_LENGTH = 32;

function getSessionSecret() {
    const secret = process.env.INFLUENCER_SESSION_SECRET;
    return secret && secret.length >= MINIMUM_SESSION_SECRET_LENGTH
        ? secret
        : null;
}

export function isInfluencerSessionConfigured() {
    return getSessionSecret() !== null;
}

export function createInfluencerSession(
    influencerId: string,
    expiresAt: number
) {
    const secret = getSessionSecret();
    if (!secret) {
        throw new Error("Influencer session authentication is not configured.");
    }

    const sessionData = `${influencerId}:${expiresAt}`;
    const signature = crypto
        .createHmac("sha256", secret)
        .update(sessionData)
        .digest("hex");

    return `${sessionData}:${signature}`;
}

export function verifyInfluencerSession(token: unknown, now = Date.now()) {
    const secret = getSessionSecret();
    if (typeof token !== "string" || !secret) {
        return null;
    }

    const parts = token.split(":");
    if (parts.length !== 3) {
        return null;
    }

    const [influencerId, expiration, receivedSignature] = parts;
    const expiresAt = Number(expiration);
    if (
        !/^[a-f0-9]{24}$/i.test(influencerId) ||
        !Number.isSafeInteger(expiresAt) ||
        expiresAt <= now ||
        !/^[a-f0-9]{64}$/i.test(receivedSignature)
    ) {
        return null;
    }

    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${influencerId}:${expiration}`)
        .digest();
    const providedSignature = Buffer.from(receivedSignature, "hex");

    if (
        providedSignature.length !== expectedSignature.length ||
        !crypto.timingSafeEqual(providedSignature, expectedSignature)
    ) {
        return null;
    }

    return { influencerId, expiresAt };
}
