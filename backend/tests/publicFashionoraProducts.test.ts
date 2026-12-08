import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import type { Request, Response } from "express";
import {
    getPublicFashionoraProducts,
} from "../src/controllers/publicFashionoraProduct.controller.js";
import { createPublicOrder } from "../src/controllers/publicOrder.controller.js";
import Product from "../src/models/product.model.js";
import Customer from "../src/models/customer.model.js";
import Order from "../src/models/order.model.js";
import InfluencerProductAssignment from "../src/models/influencerProductAssignment.model.js";
import Influencer from "../src/models/influencer.model.js";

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

function makeOrderRequest(overrides: Record<string, unknown> = {}) {
    return {
        body: {
            productId: new mongoose.Types.ObjectId().toString(),
            quantity: 1,
            fullName: "Account Customer",
            email: "account@example.test",
            deliveryAddress: {
                fullName: "Untrusted submitted name",
                email: "untrusted@example.test",
                phone: "1234567890",
                addressLine1: "1 Fashion Street",
                city: "Mumbai",
                district: "Mumbai",
                state: "Maharashtra",
                postalCode: "400001",
                country: "India",
            },
            ...overrides,
        },
        customer: {
            _id: new mongoose.Types.ObjectId().toString(),
            name: "Account Customer",
            email: "account@example.test",
        },
    } as Request;
}

test("public owned-product listing filters to published Fashionora-owned products", async () => {
    const products = [{ _id: "product-1", name: "Original" }];
    let filter: unknown;
    let projection = "";
    let sort: unknown;

    const query = {
        select(value: string) {
            projection = value;
            return this;
        },
        sort(value: unknown) {
            sort = value;
            return this;
        },
        lean() {
            return Promise.resolve(products);
        },
    };
    const restoreFind = stubMethod(Product, "find", (value: unknown) => {
        filter = value;
        return query;
    });

    try {
        const response = mockResponse();
        await getPublicFashionoraProducts(
            {} as Request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 200);
        assert.deepEqual(filter, {
            productType: "fashionora",
            sourceType: "fashionora_owned",
            status: "published",
        });
        assert.equal(
            projection,
            "name slug images price originalPrice currency stockQuantity"
        );
        assert.deepEqual(sort, { createdAt: -1 });
        assert.deepEqual(response.body, { success: true, products });
    } finally {
        restoreFind();
    }
});

test("direct owned-product orders are created without influencer attribution", async () => {
    const productId = new mongoose.Types.ObjectId();
    const product = {
        _id: productId,
        productType: "fashionora",
        sourceType: "fashionora_owned",
        status: "published",
        influencerEligible: false,
        stockQuantity: 4,
        name: "Original",
        slug: "original",
        images: ["https://example.test/original.jpg"],
        price: 2500,
        currency: "INR",
    };
    let createdOrder: Record<string, unknown> | undefined;
    let savedAddress: Record<string, unknown> | undefined;
    const restoreFindProduct = stubMethod(
        Product,
        "findOne",
        async () => product
    );
    const restoreUpdateCustomer = stubMethod(
        Customer,
        "updateOne",
        async (_filter: unknown, update: { $set: { deliveryAddress: Record<string, unknown> } }) => {
            savedAddress = update.$set.deliveryAddress;
            return { matchedCount: 1 };
        }
    );
    const restoreCreateOrder = stubMethod(
        Order,
        "create",
        async (order: Record<string, unknown>) => {
            createdOrder = order;
            return {
                ...order,
                _id: new mongoose.Types.ObjectId(),
                orderNumber: "FRL-TEST",
                createdAt: new Date(),
            };
        }
    );

    try {
        const request = makeOrderRequest({
            productId: productId.toString(),
        });
        const customerId = (
            request as Request & { customer: { _id: string } }
        ).customer._id;
        const response = mockResponse();
        await createPublicOrder(
            request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 201);
        assert.equal(createdOrder?.customerId, customerId);
        const items = createdOrder?.items as Record<string, unknown>[];
        assert.equal(items.length, 1);
        assert.equal("influencerId" in items[0], false);
        assert.equal("influencerAssignmentId" in items[0], false);
        assert.equal("referralCode" in items[0], false);
        assert.equal(items[0].commissionAmount, 0);
        assert.equal(items[0].commissionStatus, "not_applicable");
        assert.equal(createdOrder?.commissionAmount, 0);
        assert.equal(createdOrder?.commissionStatus, "not_applicable");
        assert.deepEqual(savedAddress, {
            phone: "1234567890",
            addressLine1: "1 Fashion Street",
            addressLine2: "",
            city: "Mumbai",
            district: "Mumbai",
            state: "Maharashtra",
            postalCode: "400001",
            country: "India",
        });
        const address = createdOrder?.deliveryAddress as Record<string, unknown>;
        assert.equal(address.fullName, "Account Customer");
        assert.equal(address.email, "account@example.test");
    } finally {
        restoreFindProduct();
        restoreUpdateCustomer();
        restoreCreateOrder();
    }
});

test("unauthenticated requests cannot create public orders", async () => {
    let orderCreated = false;
    const request = makeOrderRequest();
    Reflect.deleteProperty(request, "customer");
    const restoreCreateOrder = stubMethod(
        Order,
        "create",
        async () => {
            orderCreated = true;
            return {};
        }
    );

    try {
        const response = mockResponse();
        await createPublicOrder(
            request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 401);
        assert.equal(orderCreated, false);
    } finally {
        restoreCreateOrder();
    }
});

test("orders with a referral retain influencer attribution", async () => {
    const productId = new mongoose.Types.ObjectId();
    const influencerId = new mongoose.Types.ObjectId();
    const assignmentId = new mongoose.Types.ObjectId();
    const product = {
        _id: productId,
        productType: "fashionora",
        sourceType: "fashionora_owned",
        status: "published",
        influencerEligible: true,
        stockQuantity: 4,
        name: "Original",
        slug: "original",
        images: ["https://example.test/original.jpg"],
        price: 2500,
        currency: "INR",
    };
    const assignment = {
        _id: assignmentId,
        influencerId,
        referralCode: "creator-123",
    };
    let createdOrder: Record<string, unknown> | undefined;
    const restoreUpdateCustomer = stubMethod(
        Customer,
        "updateOne",
        async () => ({ matchedCount: 1 })
    );
    const restoreFindProduct = stubMethod(
        Product,
        "findOne",
        async () => product
    );
    const restoreFindAssignment = stubMethod(
        InfluencerProductAssignment,
        "findOne",
        async () => assignment
    );
    const restoreFindInfluencer = stubMethod(
        Influencer,
        "findOne",
        async () => ({ _id: influencerId })
    );
    const restoreCreateOrder = stubMethod(
        Order,
        "create",
        async (order: Record<string, unknown>) => {
            createdOrder = order;
            return {
                ...order,
                _id: new mongoose.Types.ObjectId(),
                orderNumber: "FRL-TEST",
                createdAt: new Date(),
            };
        }
    );

    try {
        const request = makeOrderRequest({
            productId: productId.toString(),
            referralCode: "CREATOR-123",
        });
        const customerId = (
            request as Request & { customer: { _id: string } }
        ).customer._id;
        const response = mockResponse();
        await createPublicOrder(
            request,
            response as unknown as Response
        );

        assert.equal(response.statusCode, 201);
        assert.equal(createdOrder?.customerId, customerId);
        const items = createdOrder?.items as Record<string, unknown>[];
        assert.equal(items[0].influencerId, influencerId);
        assert.equal(items[0].influencerAssignmentId, assignmentId);
        assert.equal(items[0].referralCode, "creator-123");
    } finally {
        restoreFindProduct();
        restoreUpdateCustomer();
        restoreFindAssignment();
        restoreFindInfluencer();
        restoreCreateOrder();
    }
});
