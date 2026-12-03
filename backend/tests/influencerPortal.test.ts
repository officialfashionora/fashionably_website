import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import Influencer from "../src/models/influencer.model.js";
import InfluencerProductAssignment from "../src/models/influencerProductAssignment.model.js";
import Product from "../src/models/product.model.js";
import {
    createInfluencerSession,
    INFLUENCER_SESSION_COOKIE,
    verifyInfluencerSession,
} from "../src/auth/influencerSession.js";
import {
    requireInfluencerSession,
} from "../src/middleware/requireInfluencerSession.js";
import {
    getInfluencerProducts,
    loginInfluencer,
} from "../src/controllers/influencerPortal.controller.js";
import {
    getPublicFashionoraProduct,
} from "../src/controllers/publicFashionoraProduct.controller.js";
import { hashInfluencerPassword } from "../src/utils/influencerSecurity.js";
import influencerPortalRoutes from "../src/routes/influencerPortalRoutes.js";

const SESSION_SECRET = "test-only-influencer-session-secret-32";
const INFLUENCER_ID = "507f1f77bcf86cd799439011";

function stubMethod(target: object, key: string, value: unknown) {
    const previous = Object.getOwnPropertyDescriptor(target, key);
    Object.defineProperty(target, key, {
        configurable: true,
        writable: true,
        value,
    });
    return () => {
        if (previous) {
            Object.defineProperty(target, key, previous);
        } else {
            Reflect.deleteProperty(target, key);
        }
    };
}

function mockResponse() {
    const response = {
        statusCode: 200,
        body: undefined as unknown,
        cookieValue: undefined as string | undefined,
        clearedCookie: false,
        status(code: number) {
            response.statusCode = code;
            return response as unknown as Response;
        },
        json(body: unknown) {
            response.body = body;
            return response as unknown as Response;
        },
        cookie(_name: string, value: string) {
            response.cookieValue = value;
            return response as unknown as Response;
        },
        clearCookie() {
            response.clearedCookie = true;
            return response as unknown as Response;
        },
    };
    return response;
}

test("influencer sessions are signed, expire, and reject tampering", () => {
    const previousSecret = process.env.INFLUENCER_SESSION_SECRET;
    process.env.INFLUENCER_SESSION_SECRET = SESSION_SECRET;
    try {
        const expiration = Date.now() + 60_000;
        const token = createInfluencerSession(INFLUENCER_ID, expiration);
        assert.deepEqual(verifyInfluencerSession(token), {
            influencerId: INFLUENCER_ID,
            expiresAt: expiration,
        });
        assert.equal(
            verifyInfluencerSession(token, expiration),
            null
        );
        const alteredSignature = `${token.slice(0, -1)}${
            token.endsWith("0") ? "1" : "0"
        }`;
        assert.equal(verifyInfluencerSession(alteredSignature), null);
    } finally {
        if (previousSecret === undefined) {
            delete process.env.INFLUENCER_SESSION_SECRET;
        } else {
            process.env.INFLUENCER_SESSION_SECRET = previousSecret;
        }
    }
});

test("inactive influencers cannot log in", async () => {
    const previousSecret = process.env.INFLUENCER_SESSION_SECRET;
    process.env.INFLUENCER_SESSION_SECRET = SESSION_SECRET;
    const restore = stubMethod(Influencer, "findOne", () => ({
        select: async () => ({
            _id: INFLUENCER_ID,
            status: "inactive",
            approvalStatus: "pending",
            passwordHash: "not-used",
        }),
    }));
    try {
        const response = mockResponse();
        await loginInfluencer(
            {
                body: {
                    email: "creator@example.com",
                    password: "valid-password-123",
                },
            } as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 401);
        assert.equal(response.cookieValue, undefined);
    } finally {
        restore();
        if (previousSecret === undefined) {
            delete process.env.INFLUENCER_SESSION_SECRET;
        } else {
            process.env.INFLUENCER_SESSION_SECRET = previousSecret;
        }
    }
});

test("active influencer login sets a separate session without returning credentials", async () => {
    const previousSecret = process.env.INFLUENCER_SESSION_SECRET;
    process.env.INFLUENCER_SESSION_SECRET = SESSION_SECRET;
    const passwordHash = await hashInfluencerPassword("valid-password-123");
    const restore = stubMethod(Influencer, "findOne", () => ({
        select: async () => ({
            _id: INFLUENCER_ID,
            name: "Creator",
            email: "creator@example.com",
            status: "active",
            approvalStatus: "approved",
            passwordHash,
        }),
    }));
    try {
        const response = mockResponse();
        await loginInfluencer(
            {
                body: {
                    email: "creator@example.com",
                    password: "valid-password-123",
                },
            } as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 200);
        assert.ok(response.cookieValue);
        assert.equal(
            verifyInfluencerSession(response.cookieValue)?.influencerId,
            INFLUENCER_ID
        );
        const body = response.body as {
            influencer: Record<string, unknown>;
        };
        assert.equal("passwordHash" in body.influencer, false);
        assert.equal(body.influencer.approvalStatus, "approved");
    } finally {
        restore();
        if (previousSecret === undefined) {
            delete process.env.INFLUENCER_SESSION_SECRET;
        } else {
            process.env.INFLUENCER_SESSION_SECRET = previousSecret;
        }
    }
});

test("session middleware derives identity and rejects an inactive account", async () => {
    const previousSecret = process.env.INFLUENCER_SESSION_SECRET;
    process.env.INFLUENCER_SESSION_SECRET = SESSION_SECRET;
    const restore = stubMethod(Influencer, "findById", () => ({
        select: () => ({
            lean: async () => ({
                _id: INFLUENCER_ID,
                name: "Creator",
                email: "creator@example.com",
                phone: "123456789",
                socialMedia: [],
                status: "inactive",
                approvalStatus: "pending",
            }),
        }),
    }));
    try {
        const token = createInfluencerSession(
            INFLUENCER_ID,
            Date.now() + 60_000
        );
        const request = {
            cookies: { [INFLUENCER_SESSION_COOKIE]: token },
        } as unknown as Request;
        const response = mockResponse();
        let nextCalled = false;

        await requireInfluencerSession(
            request,
            response as unknown as Response,
            (() => {
                nextCalled = true;
            }) as NextFunction
        );

        assert.equal(response.statusCode, 403);
        assert.equal(nextCalled, false);
    } finally {
        restore();
        if (previousSecret === undefined) {
            delete process.env.INFLUENCER_SESSION_SECRET;
        } else {
            process.env.INFLUENCER_SESSION_SECRET = previousSecret;
        }
    }
});

test("active influencer session is authorized using its signed identity", async () => {
    const previousSecret = process.env.INFLUENCER_SESSION_SECRET;
    process.env.INFLUENCER_SESSION_SECRET = SESSION_SECRET;
    const restore = stubMethod(Influencer, "findById", () => ({
        select: () => ({
            lean: async () => ({
                _id: INFLUENCER_ID,
                name: "Creator",
                email: "creator@example.com",
                phone: "123456789",
                socialMedia: [],
                status: "active",
                approvalStatus: "approved",
            }),
        }),
    }));
    try {
        const token = createInfluencerSession(
            INFLUENCER_ID,
            Date.now() + 60_000
        );
        const request = {
            cookies: { [INFLUENCER_SESSION_COOKIE]: token },
        } as unknown as Request & { influencerId?: string };
        const response = mockResponse();
        let nextCalled = false;

        await requireInfluencerSession(
            request as Request,
            response as unknown as Response,
            (() => {
                nextCalled = true;
            }) as NextFunction
        );

        assert.equal(response.statusCode, 200);
        assert.equal(nextCalled, true);
        assert.equal(request.influencerId, INFLUENCER_ID);
    } finally {
        restore();
        if (previousSecret === undefined) {
            delete process.env.INFLUENCER_SESSION_SECRET;
        } else {
            process.env.INFLUENCER_SESSION_SECRET = previousSecret;
        }
    }
});

test("assigned products are queried only for the authenticated influencer", async () => {
    let queriedInfluencerId = "";
    const restore = stubMethod(InfluencerProductAssignment, "find", (filter: {
        influencerId: string;
    }) => {
        queriedInfluencerId = filter.influencerId;
        const query = {
            populate() {
                return this;
            },
            sort() {
                return this;
            },
            async lean() {
                return [
                    {
                        _id: "assignment-id",
                        active: true,
                        referralCode: "existing-referral-code",
                        createdAt: new Date("2025-01-01T00:00:00.000Z"),
                        productId: {
                            _id: "product-id",
                            name: "Test product",
                            slug: "test-product",
                            category: "Accessories",
                            images: ["https://example.com/product.jpg"],
                            price: 2500,
                            currency: "INR",
                            productType: "fashionora",
                            sourceType: "partner_brand",
                            partnerBusiness: { name: "Partner" },
                            influencerEligible: true,
                            influencerCommission: {
                                commissionType: "percentage",
                                commissionValue: 10,
                            },
                            status: "published",
                        },
                    },
                    {
                        _id: "external-assignment",
                        active: true,
                        referralCode: "external-referral-code",
                        createdAt: new Date("2025-01-02T00:00:00.000Z"),
                        productId: {
                            _id: "external-product-id",
                            name: "Affiliate product",
                            slug: "affiliate-product",
                            category: "Accessories",
                            images: ["https://example.com/affiliate.jpg"],
                            price: 2500,
                            currency: "INR",
                            productType: "external_affiliate",
                            sourceType: "fashionora_owned",
                            partnerBusiness: null,
                            influencerEligible: true,
                            status: "published",
                        },
                    },
                ];
            },
        };
        return query;
    });

    try {
        const response = mockResponse();
        await getInfluencerProducts(
            { influencerId: INFLUENCER_ID } as unknown as Request,
            response as unknown as Response
        );

        const body = response.body as {
            success: boolean;
            products: {
                referralCode: string | null;
                product: { commission: { commissionValue: number } };
            }[];
        };
        assert.equal(response.statusCode, 200);
        assert.equal(queriedInfluencerId, INFLUENCER_ID);
        assert.equal(body.products.length, 1);
        assert.equal(body.products[0].referralCode, "existing-referral-code");
        assert.equal(body.products[0].product.commission.commissionValue, 10);
    } finally {
        restore();
    }
});

test("public Fashionora product response omits commission configuration", async () => {
    let queryFilter: Record<string, unknown> | undefined;
    const restore = stubMethod(Product, "findOne", (filter: Record<string, unknown>) => {
        queryFilter = filter;
        return {
            select() {
                return this;
            },
            populate() {
                return this;
            },
            async lean() {
                return {
                    _id: "product-id",
                    name: "Public product",
                    slug: "public-product",
                    description: "Product details",
                    category: "Accessories",
                    images: ["https://example.com/product.jpg"],
                    price: 500,
                    currency: "INR",
                    partnerBusiness: { name: "Partner" },
                    influencerEligible: true,
                    influencerCommission: {
                        commissionType: "percentage",
                        commissionValue: 15,
                    },
                };
            },
        };
    });

    try {
        const response = mockResponse();
        await getPublicFashionoraProduct(
            { params: { slug: "public-product" } } as unknown as Request,
            response as unknown as Response
        );

        const body = response.body as {
            product: Record<string, unknown>;
        };
        assert.equal(response.statusCode, 200);
        assert.deepEqual(queryFilter, {
            slug: "public-product",
            productType: "fashionora",
            status: "published",
        });
        assert.equal("influencerCommission" in body.product, false);
        assert.equal("influencerEligible" in body.product, false);
    } finally {
        restore();
    }
});

