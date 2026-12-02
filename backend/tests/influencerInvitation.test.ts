import assert from "node:assert/strict";
import { test } from "node:test";
import { sendInfluencerSetupInvitation } from "../src/services/influencerInvitation.js";
import Influencer from "../src/models/influencer.model.js";
import { resendInfluencerInvitation } from "../src/controllers/influencer.controller.js";

const emailEnvironmentKeys = [
    "RESEND_API_KEY",
    "INFLUENCER_INVITE_FROM_EMAIL",
    "PUBLIC_APP_URL",
] as const;

test("invitation delivery reports missing email configuration without a token fallback", async () => {
    const savedValues = emailEnvironmentKeys.map((key) => process.env[key]);
    try {
        for (const key of emailEnvironmentKeys) delete process.env[key];
        const result = await sendInfluencerSetupInvitation(
            "influencer@example.test",
            "Test Influencer",
            "a".repeat(64)
        );
        assert.deepEqual(result, { status: "unconfigured" });
        assert.equal(JSON.stringify(result).includes("a".repeat(64)), false);
    } finally {
        emailEnvironmentKeys.forEach((key, index) => {
            const value = savedValues[index];
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        });
    }
});

test("Resend delivery errors are reported without exposing the setup token", async () => {
    const savedValues = emailEnvironmentKeys.map((key) => process.env[key]);
    const originalFetch = globalThis.fetch;
    try {
        process.env.RESEND_API_KEY = "re_test_key";
        process.env.INFLUENCER_INVITE_FROM_EMAIL =
            "Fashionora <test@example.test>";
        process.env.PUBLIC_APP_URL = "https://fashionora.example";
        globalThis.fetch = async () =>
            new Response(JSON.stringify({ message: "Invalid API key" }), {
                status: 401,
                headers: { "content-type": "application/json" },
            });

        const result = await sendInfluencerSetupInvitation(
            "influencer@example.test",
            "Test Influencer",
            "b".repeat(64)
        );
        assert.deepEqual(result, { status: "failed" });
        assert.equal(JSON.stringify(result).includes("b".repeat(64)), false);
    } finally {
        globalThis.fetch = originalFetch;
        emailEnvironmentKeys.forEach((key, index) => {
            const value = savedValues[index];
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        });
    }
});

test("a failed replacement invitation preserves the current setup token", async () => {
    const savedValues = emailEnvironmentKeys.map((key) => process.env[key]);
    const originalFetch = globalThis.fetch;
    const model = Influencer as any;
    const originalFindById = model.findById;
    const originalFindOneAndUpdate = model.findOneAndUpdate;
    const state = { setupTokenHash: "previous-token-hash" };
    let updateCalls = 0;
    const influencer = {
        _id: "0123456789abcdef01234567",
        email: "influencer@example.test",
        name: "Test Influencer",
        setupStatus: "pending",
        status: "inactive",
    };
    const response = {
        statusCode: 200,
        body: null as null | Record<string, unknown>,
        status(code: number) {
            this.statusCode = code;
            return this;
        },
        json(body: Record<string, unknown>) {
            this.body = body;
            return this;
        },
    };

    try {
        process.env.RESEND_API_KEY = "re_test_key";
        process.env.INFLUENCER_INVITE_FROM_EMAIL =
            "Fashionora <test@example.test>";
        process.env.PUBLIC_APP_URL = "https://fashionora.example";
        model.findById = async () => influencer;
        model.findOneAndUpdate = async (_filter: unknown, update: any) => {
            updateCalls += 1;
            state.setupTokenHash = update.$set.setupTokenHash;
            return influencer;
        };
        globalThis.fetch = async () =>
            new Response(JSON.stringify({ message: "provider unavailable" }), {
                status: 503,
                headers: { "content-type": "application/json" },
            });

        await resendInfluencerInvitation(
            { params: { id: influencer._id } } as any,
            response as any
        );

        assert.equal(response.statusCode, 503);
        assert.equal(updateCalls, 0);
        assert.equal(state.setupTokenHash, "previous-token-hash");
        assert.equal(JSON.stringify(response.body).includes("token"), false);
    } finally {
        model.findById = originalFindById;
        model.findOneAndUpdate = originalFindOneAndUpdate;
        globalThis.fetch = originalFetch;
        emailEnvironmentKeys.forEach((key, index) => {
            const value = savedValues[index];
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        });
    }
});

test("a successful replacement email activates its new token afterwards", async () => {
    const savedValues = emailEnvironmentKeys.map((key) => process.env[key]);
    const originalFetch = globalThis.fetch;
    const model = Influencer as any;
    const originalFindById = model.findById;
    const originalFindOneAndUpdate = model.findOneAndUpdate;
    const state = { setupTokenHash: "previous-token-hash" };
    let updateCalledAfterDelivery = false;
    const influencer = {
        _id: "0123456789abcdef01234567",
        email: "influencer@example.test",
        name: "Test Influencer",
        setupStatus: "pending",
        status: "inactive",
    };
    const response = {
        statusCode: 200,
        body: null as null | Record<string, unknown>,
        status(code: number) {
            this.statusCode = code;
            return this;
        },
        json(body: Record<string, unknown>) {
            this.body = body;
            return this;
        },
    };

    try {
        process.env.RESEND_API_KEY = "re_test_key";
        process.env.INFLUENCER_INVITE_FROM_EMAIL =
            "Fashionora <test@example.test>";
        process.env.PUBLIC_APP_URL = "https://fashionora.example";
        model.findById = async () => influencer;
        model.findOneAndUpdate = async (_filter: unknown, update: any) => {
            updateCalledAfterDelivery = true;
            state.setupTokenHash = update.$set.setupTokenHash;
            return influencer;
        };
        globalThis.fetch = async () => {
            assert.equal(state.setupTokenHash, "previous-token-hash");
            assert.equal(updateCalledAfterDelivery, false);
            return new Response(JSON.stringify({ id: "email-id" }), {
                status: 200,
                headers: { "content-type": "application/json" },
            });
        };

        await resendInfluencerInvitation(
            { params: { id: influencer._id } } as any,
            response as any
        );

        assert.equal(response.statusCode, 200);
        assert.equal(updateCalledAfterDelivery, true);
        assert.notEqual(state.setupTokenHash, "previous-token-hash");
        assert.equal(JSON.stringify(response.body).includes(state.setupTokenHash), false);
    } finally {
        model.findById = originalFindById;
        model.findOneAndUpdate = originalFindOneAndUpdate;
        globalThis.fetch = originalFetch;
        emailEnvironmentKeys.forEach((key, index) => {
            const value = savedValues[index];
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        });
    }
});
