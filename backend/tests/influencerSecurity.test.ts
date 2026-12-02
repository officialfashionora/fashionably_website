import assert from "node:assert/strict";
import { test } from "node:test";
import {
    createInfluencerSetupToken,
    hashInfluencerPassword,
    hashInfluencerSetupToken,
    INFLUENCER_SETUP_TOKEN_TTL_MS,
    verifyInfluencerPassword,
} from "../src/utils/influencerSecurity.js";
import { isInfluencerEligibleProduct } from "../src/controllers/influencer.controller.js";

test("setup tokens are random, hashed, and expire after 24 hours", () => {
    const now = 1_800_000_000_000;
    const first = createInfluencerSetupToken(now);
    const second = createInfluencerSetupToken(now);

    assert.match(first.token, /^[a-f0-9]{64}$/);
    assert.notEqual(first.token, first.tokenHash);
    assert.equal(first.tokenHash, hashInfluencerSetupToken(first.token));
    assert.notEqual(first.token, second.token);
    assert.equal(first.expiresAt.getTime(), now + INFLUENCER_SETUP_TOKEN_TTL_MS);
});

test("influencer passwords use salted scrypt hashes and verify safely", async () => {
    const password = "safe-example-password-123";
    const firstHash = await hashInfluencerPassword(password);
    const secondHash = await hashInfluencerPassword(password);

    assert.notEqual(firstHash, password);
    assert.notEqual(firstHash, secondHash);
    assert.equal(await verifyInfluencerPassword(password, firstHash), true);
    assert.equal(await verifyInfluencerPassword("incorrect-password", firstHash), false);
    assert.equal(await verifyInfluencerPassword(password, "invalid"), false);
});

test("assignment eligibility excludes external, unpublished, and opted-out products", () => {
    assert.equal(
        isInfluencerEligibleProduct({
            productType: "fashionora",
            status: "published",
            influencerEligible: true,
        }),
        true
    );
    assert.equal(
        isInfluencerEligibleProduct({
            productType: "external_affiliate",
            status: "published",
            influencerEligible: true,
        }),
        false
    );
    assert.equal(
        isInfluencerEligibleProduct({
            productType: "fashionora",
            status: "draft",
            influencerEligible: true,
        }),
        false
    );
    assert.equal(
        isInfluencerEligibleProduct({
            productType: "fashionora",
            status: "published",
            influencerEligible: false,
        }),
        false
    );
});
