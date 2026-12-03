import assert from "node:assert/strict";
import { test } from "node:test";
import type { Request, Response } from "express";
import Influencer from "../src/models/influencer.model.js";
import {
    registerInfluencer,
} from "../src/controllers/influencerPortal.controller.js";
import { updateInfluencerStatus } from "../src/controllers/influencer.controller.js";
import { verifyInfluencerPassword } from "../src/utils/influencerSecurity.js";

function stubMethod(target: object, key: string, value: unknown) {
    const previous = Object.getOwnPropertyDescriptor(target, key);
    Object.defineProperty(target, key, {
        configurable: true,
        writable: true,
        value,
    });
    return () => {
        if (previous) Object.defineProperty(target, key, previous);
        else Reflect.deleteProperty(target, key);
    };
}

function mockResponse() {
    const response = {
        statusCode: 200,
        body: undefined as unknown,
        status(code: number) {
            response.statusCode = code;
            return response as unknown as Response;
        },
        json(body: unknown) {
            response.body = body;
            return response as unknown as Response;
        },
    };
    return response;
}

test("self-registration stores a password hash and creates a pending inactive application", async () => {
    let createdRecord: Record<string, unknown> | undefined;
    const restoreExists = stubMethod(Influencer, "exists", async () => null);
    const restoreCreate = stubMethod(Influencer, "create", async (record: Record<string, unknown>) => {
        createdRecord = record;
        return {
            _id: "507f1f77bcf86cd799439011",
            name: record.name,
            email: record.email,
            socialMedia: record.socialMedia,
            status: record.status,
            approvalStatus: record.approvalStatus,
        };
    });
    const password = "registration-password-123";

    try {
        const response = mockResponse();
        await registerInfluencer(
            {
                body: {
                    name: "Creator",
                    email: "CREATOR@example.test",
                    password,
                    socialMedia: [
                        {
                            platform: "Instagram",
                            url: "https://instagram.com/creator",
                        },
                    ],
                },
            } as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 201);
        assert.equal(createdRecord?.name, "Creator");
        assert.equal(createdRecord?.email, "creator@example.test");
        assert.equal(createdRecord?.status, "inactive");
        assert.equal(createdRecord?.approvalStatus, "pending");
        assert.equal(typeof createdRecord?.passwordHash, "string");
        assert.notEqual(createdRecord?.passwordHash, password);
        assert.equal(
            await verifyInfluencerPassword(
                password,
                createdRecord?.passwordHash as string
            ),
            true
        );
        assert.equal(
            JSON.stringify(response.body).includes(password),
            false
        );
    } finally {
        restoreExists();
        restoreCreate();
    }
});

test("self-registration rejects weak passwords before writing an account", async () => {
    let createCalled = false;
    const restoreExists = stubMethod(Influencer, "exists", async () => null);
    const restoreCreate = stubMethod(Influencer, "create", async () => {
        createCalled = true;
        return {};
    });

    try {
        const response = mockResponse();
        await registerInfluencer(
            {
                body: {
                    name: "Creator",
                    email: "creator@example.test",
                    password: "short",
                    socialMedia: [],
                },
            } as Request,
            response as unknown as Response
        );
        assert.equal(response.statusCode, 400);
        assert.equal(createCalled, false);
    } finally {
        restoreExists();
        restoreCreate();
    }
});

test("admin approval activates a registered application", async () => {
    const applicant = {
        _id: "507f1f77bcf86cd799439011",
        name: "Creator",
        email: "creator@example.test",
        phone: "",
        socialMedia: [],
        status: "inactive",
        approvalStatus: "pending",
        passwordHash: "stored-password-hash",
        createdAt: new Date(),
        updatedAt: new Date(),
        async save() {},
    };
    const restoreFindById = stubMethod(Influencer, "findById", () => ({
        select: async () => applicant,
    }));
    try {
        const response = mockResponse();
        await updateInfluencerStatus(
            {
                params: { id: applicant._id },
                body: { status: "active" },
            } as unknown as Request,
            response as unknown as Response
        );
        assert.equal(response.statusCode, 200);
        assert.equal(applicant.status, "active");
        assert.equal(applicant.approvalStatus, "approved");
        assert.equal(
            (response.body as { influencer: Record<string, unknown> })
                .influencer.passwordHash,
            undefined
        );
    } finally {
        restoreFindById();
    }
});
