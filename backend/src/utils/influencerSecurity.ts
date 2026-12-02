import crypto from "node:crypto";

export const INFLUENCER_SETUP_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_HASH_N = 32768;
const PASSWORD_HASH_R = 8;
const PASSWORD_HASH_P = 1;
const PASSWORD_HASH_BYTES = 64;

export function createInfluencerSetupToken(now = Date.now()) {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    return {
        token,
        tokenHash,
        expiresAt: new Date(now + INFLUENCER_SETUP_TOKEN_TTL_MS),
    };
}

export function hashInfluencerSetupToken(token: string) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function derivePasswordHash(password: string, salt: Buffer) {
    return new Promise<Buffer>((resolve, reject) => {
        crypto.scrypt(
            password,
            salt,
            PASSWORD_HASH_BYTES,
            {
                N: PASSWORD_HASH_N,
                r: PASSWORD_HASH_R,
                p: PASSWORD_HASH_P,
                maxmem: 64 * 1024 * 1024,
            },
            (error, derivedKey) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(derivedKey);
            }
        );
    });
}

export async function hashInfluencerPassword(password: string) {
    const salt = crypto.randomBytes(16);
    const derivedKey = await derivePasswordHash(password, salt);
    return [
        "scrypt",
        PASSWORD_HASH_N,
        PASSWORD_HASH_R,
        PASSWORD_HASH_P,
        salt.toString("hex"),
        derivedKey.toString("hex"),
    ].join("$");
}

export async function verifyInfluencerPassword(
    password: string,
    storedHash: string
) {
    const [algorithm, nValue, rValue, pValue, saltHex, hashHex, ...extra] =
        storedHash.split("$");
    if (
        algorithm !== "scrypt" ||
        Number(nValue) !== PASSWORD_HASH_N ||
        Number(rValue) !== PASSWORD_HASH_R ||
        Number(pValue) !== PASSWORD_HASH_P ||
        !/^[a-f0-9]{32}$/i.test(saltHex || "") ||
        !/^[a-f0-9]{128}$/i.test(hashHex || "") ||
        extra.length > 0
    ) {
        return false;
    }

    const expected = Buffer.from(hashHex, "hex");
    const actual = await derivePasswordHash(password, Buffer.from(saltHex, "hex"));
    return crypto.timingSafeEqual(actual, expected);
}
