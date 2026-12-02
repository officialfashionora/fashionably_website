import assert from "node:assert/strict";
import { test } from "node:test";
import Influencer from "../src/models/influencer.model.js";
import { completeInfluencerPasswordSetup } from "../src/controllers/influencerSetup.controller.js";
import { createInfluencerSetupToken } from "../src/utils/influencerSecurity.js";

test("password setup consumes its token once and leaves Admin activation separate", async () => {
    const model = Influencer as any;
    const originalFindOne = model.findOne;
    const originalFindOneAndUpdate = model.findOneAndUpdate;
    const token = createInfluencerSetupToken();
    const state: {
        consumed: boolean;
        passwordHash?: string;
        setupStatus: string;
        status: string;
    } = {
        consumed: false,
        setupStatus: "pending",
        status: "inactive",
    };

    model.findOne = () => ({
        select: async () => (state.consumed ? null : { _id: "influencer-id" }),
    });
    model.findOneAndUpdate = async (_filter: unknown, update: any) => {
        if (state.consumed) return null;
        state.consumed = true;
        state.passwordHash = update.$set.passwordHash;
        state.setupStatus = update.$set.setupStatus;
        return { status: state.status };
    };

    function createResponse() {
        return {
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
    }

    try {
        const request = {
            body: { token: token.token, password: "example-password-1234" },
        } as any;
        const firstResponse = createResponse();
        await completeInfluencerPasswordSetup(request, firstResponse as any);

        assert.equal(firstResponse.statusCode, 200);
        assert.equal(state.consumed, true);
        assert.equal(state.setupStatus, "completed");
        assert.equal(state.status, "inactive");
        assert.notEqual(state.passwordHash, request.body.password);
        assert.equal(JSON.stringify(firstResponse.body).includes(token.token), false);

        const replayResponse = createResponse();
        await completeInfluencerPasswordSetup(request, replayResponse as any);
        assert.equal(replayResponse.statusCode, 400);
        assert.equal(state.setupStatus, "completed");
    } finally {
        model.findOne = originalFindOne;
        model.findOneAndUpdate = originalFindOneAndUpdate;
    }
});
