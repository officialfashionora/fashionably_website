import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import type { NextFunction, Request, Response } from "express";
import {
    getCurrentCustomer,
    loginCustomer,
    logoutCustomer,
    registerCustomer,
} from "../src/controllers/customerAuth.controller.js";
import {
    createCustomerSession,
    CUSTOMER_SESSION_COOKIE,
    CUSTOMER_SESSION_DURATION_MS,
    verifyCustomerSession,
} from "../src/auth/customerSession.js";
import Customer from "../src/models/customer.model.js";
import { requireCustomerSession } from "../src/middleware/requireCustomerSession.js";
import {
    hashPassword,
    verifyPassword,
} from "../src/utils/passwordSecurity.js";

const TEST_SESSION_SECRET =
    "customer-test-session-secret-with-more-than-32-characters";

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
        cookieName: "",
        cookieValue: "",
        cookieOptions: undefined as Record<string, unknown> | undefined,
        clearedCookieName: "",
        status(code: number) {
            response.statusCode = code;
            return response as unknown as Response;
        },
        json(body: unknown) {
            response.body = body;
            return response as unknown as Response;
        },
        cookie(
            name: string,
            value: string,
            options: Record<string, unknown>
        ) {
            response.cookieName = name;
            response.cookieValue = value;
            response.cookieOptions = options;
            return response as unknown as Response;
        },
        clearCookie(name: string) {
            response.clearedCookieName = name;
            return response as unknown as Response;
        },
    };
    return response;
}

function useTestSessionSecret() {
    const previous = process.env.CUSTOMER_SESSION_SECRET;
    process.env.CUSTOMER_SESSION_SECRET = TEST_SESSION_SECRET;
    return () => {
        if (previous === undefined) {
            delete process.env.CUSTOMER_SESSION_SECRET;
        } else {
            process.env.CUSTOMER_SESSION_SECRET = previous;
        }
    };
}

test("customer registration hashes the password and creates a secure session", async () => {
    const restoreSecret = useTestSessionSecret();
    const customerId = new mongoose.Types.ObjectId();
    let createdRecord: Record<string, unknown> | undefined;
    const restoreExists = stubMethod(Customer, "exists", async () => null);
    const restoreCreate = stubMethod(
        Customer,
        "create",
        async (record: Record<string, unknown>) => {
            createdRecord = record;
            return {
                _id: customerId,
                name: record.name,
                email: record.email,
            };
        }
    );

    try {
        const response = mockResponse();
        await registerCustomer(
            {
                body: {
                    name: "  Customer Name  ",
                    email: "CUSTOMER@example.test",
                    password: "a-secure-test-password",
                },
            } as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 201);
        assert.equal(createdRecord?.name, "Customer Name");
        assert.equal(createdRecord?.email, "customer@example.test");
        assert.notEqual(createdRecord?.passwordHash, "a-secure-test-password");
        assert.equal(
            await verifyPassword(
                "a-secure-test-password",
                String(createdRecord?.passwordHash)
            ),
            true
        );
        assert.equal(response.cookieName, CUSTOMER_SESSION_COOKIE);
        assert.equal(response.cookieOptions?.httpOnly, true);
        assert.equal(response.cookieOptions?.sameSite, "strict");
        assert.equal(
            response.cookieOptions?.maxAge,
            CUSTOMER_SESSION_DURATION_MS
        );
        assert.deepEqual(verifyCustomerSession(response.cookieValue), {
            customerId: customerId.toString(),
            expiresAt: Number(response.cookieValue.split(":")[1]),
        });
        const responseBody = response.body as {
            customer: Record<string, unknown>;
        };
        assert.equal("passwordHash" in responseBody.customer, false);
    } finally {
        restoreExists();
        restoreCreate();
        restoreSecret();
    }
});

test("customer login verifies the stored password and creates a session", async () => {
    const restoreSecret = useTestSessionSecret();
    const customerId = new mongoose.Types.ObjectId();
    const passwordHash = await hashPassword("a-secure-test-password");
    const customer = {
        _id: customerId,
        name: "Customer Name",
        email: "customer@example.test",
        passwordHash,
    };
    const restoreFind = stubMethod(Customer, "findOne", () => ({
        select() {
            return Promise.resolve(customer);
        },
    }));

    try {
        const response = mockResponse();
        await loginCustomer(
            {
                body: {
                    email: "CUSTOMER@example.test",
                    password: "a-secure-test-password",
                },
            } as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 200);
        assert.equal(response.cookieName, CUSTOMER_SESSION_COOKIE);
        assert.equal(
            (response.body as { customer: { email: string } }).customer.email,
            "customer@example.test"
        );
    } finally {
        restoreFind();
        restoreSecret();
    }
});

test("customer session middleware rejects unauthenticated order requests", async () => {
    const response = mockResponse();
    let nextCalled = false;
    await requireCustomerSession(
        { cookies: {} } as Request,
        response as unknown as Response,
        (() => {
            nextCalled = true;
        }) as NextFunction
    );

    assert.equal(response.statusCode, 401);
    assert.equal(nextCalled, false);
});

test("customer sessions use an isolated key derived from SESSION_SECRET when no override is set", () => {
    const previousCustomerSecret = process.env.CUSTOMER_SESSION_SECRET;
    const previousSessionSecret = process.env.SESSION_SECRET;
    delete process.env.CUSTOMER_SESSION_SECRET;
    process.env.SESSION_SECRET = TEST_SESSION_SECRET;

    try {
        const customerId = new mongoose.Types.ObjectId();
        const token = createCustomerSession(
            customerId.toString(),
            Date.now() + CUSTOMER_SESSION_DURATION_MS
        );
        assert.equal(
            verifyCustomerSession(token)?.customerId,
            customerId.toString()
        );
    } finally {
        if (previousCustomerSecret === undefined) {
            delete process.env.CUSTOMER_SESSION_SECRET;
        } else {
            process.env.CUSTOMER_SESSION_SECRET = previousCustomerSecret;
        }
        if (previousSessionSecret === undefined) {
            delete process.env.SESSION_SECRET;
        } else {
            process.env.SESSION_SECRET = previousSessionSecret;
        }
    }
});

test("customer sessions reject expired and tampered tokens", () => {
    const restoreSecret = useTestSessionSecret();
    try {
        const customerId = new mongoose.Types.ObjectId().toString();
        const token = createCustomerSession(customerId, 2000);
        assert.equal(verifyCustomerSession(token, 1000)?.customerId, customerId);
        assert.equal(verifyCustomerSession(token, 2000), null);
        assert.equal(
            verifyCustomerSession(`${token.slice(0, -1)}0`, 1000),
            null
        );
    } finally {
        restoreSecret();
    }
});

test("customer session middleware provides safe profile details to the current-account endpoint", async () => {
    const restoreSecret = useTestSessionSecret();
    const customerId = new mongoose.Types.ObjectId();
    const deliveryAddress = {
        phone: "1234567890",
        addressLine1: "1 Fashion Street",
        addressLine2: "Floor 2",
        city: "Mumbai",
        district: "Mumbai",
        state: "Maharashtra",
        postalCode: "400001",
        country: "India",
    };
    const token = createCustomerSession(
        customerId.toString(),
        Date.now() + CUSTOMER_SESSION_DURATION_MS
    );
    const restoreFind = stubMethod(Customer, "findById", () => ({
        select() {
            return {
                lean: async () => ({
                    _id: customerId,
                    name: "Customer Name",
                    email: "customer@example.test",
                    passwordHash: "must-not-be-returned",
                    deliveryAddress,
                }),
            };
        },
    }));

    try {
        const request = { cookies: { [CUSTOMER_SESSION_COOKIE]: token } } as Request;
        const middlewareResponse = mockResponse();
        let nextCalled = false;
        await requireCustomerSession(
            request,
            middlewareResponse as unknown as Response,
            (() => {
                nextCalled = true;
            }) as NextFunction
        );
        assert.equal(nextCalled, true);

        const response = mockResponse();
        await getCurrentCustomer(request, response as unknown as Response);
        assert.deepEqual(response.body, {
            success: true,
            customer: {
                _id: customerId.toString(),
                name: "Customer Name",
                email: "customer@example.test",
                deliveryAddress,
            },
        });
    } finally {
        restoreFind();
        restoreSecret();
    }
});

test("customer logout clears only the customer session cookie", () => {
    const response = mockResponse();
    logoutCustomer({} as Request, response as unknown as Response);

    assert.equal(response.clearedCookieName, CUSTOMER_SESSION_COOKIE);
    assert.deepEqual(response.body, {
        success: true,
        message: "Signed out.",
    });
});
