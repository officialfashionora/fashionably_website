import assert from "node:assert/strict";
import { test } from "node:test";
import {
    hashInfluencerPassword,
    verifyInfluencerPassword,
} from "../src/utils/influencerSecurity.js";
import { isInfluencerEligibleProduct } from "../src/controllers/influencer.controller.js";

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
