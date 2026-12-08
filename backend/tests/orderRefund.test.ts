
import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";

import Order from "../src/models/order.model.js";
import Product from "../src/models/product.model.js";
import Commission from "../src/models/commission.model.js";
import { confirmOrderRefund } from "../src/services/orderRefund.service.js";

const VALID_ORDER_ID = "507f1f77bcf86cd799439011";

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

function mockSession() {
    return {
        async withTransaction(callback: () => Promise<void>) {
            await callback();
        },
        async endSession() {},
    };
}

function mockOrderQuery(order: unknown) {
    return {
        session() {
            return Promise.resolve(order);
        },
    };
}

function stubSession() {
    return stubMethod(
        mongoose,
        "startSession",
        async () => mockSession()
    );
}

// 1. Rejects invalid order ID
test("rejects an invalid order ID", async () => {
    await assert.rejects(
        () => confirmOrderRefund({
            orderId: "invalid-id",
            refundReference: "REF-001",
            refundReason: "Customer cancellation",
        }),
        /Invalid order ID/
    );
});

// 2. Rejects empty refund reference
test("rejects an empty refund reference", async () => {
    await assert.rejects(
        () => confirmOrderRefund({
            orderId: VALID_ORDER_ID,
            refundReference: "   ",
            refundReason: "Customer cancellation",
        }),
        /Refund reference is required/
    );
});

// 3. Rejects empty refund reason
test("rejects an empty refund reason", async () => {
    await assert.rejects(
        () => confirmOrderRefund({
            orderId: VALID_ORDER_ID,
            refundReference: "REF-001",
            refundReason: "   ",
        }),
        /Refund reason is required/
    );
});

// 4. Rejects when order does not exist
test("rejects a refund when the order does not exist", async () => {
    const restoreSession = stubSession();
    const restoreFind = stubMethod(
        Order,
        "findById",
        () => mockOrderQuery(null)
    );

    try {
        await assert.rejects(
            () => confirmOrderRefund({
                orderId: VALID_ORDER_ID,
                refundReference: "REF-001",
                refundReason: "Customer cancellation",
            }),
            /Order not found/
        );
    } finally {
        restoreFind();
        restoreSession();
    }
});

// 5. Rejects unpaid order
test("rejects a refund for an unpaid order", async () => {
    const restoreSession = stubSession();

    const unpaidOrder = {
        paymentStatus: "pending",
        orderStatus: "pending",
        refundStatus: "not_requested",
    };

    const restoreFind = stubMethod(
        Order,
        "findById",
        () => mockOrderQuery(unpaidOrder)
    );

    try {
        await assert.rejects(
            () => confirmOrderRefund({
                orderId: VALID_ORDER_ID,
                refundReference: "REF-001",
                refundReason: "Customer cancellation",
            }),
            /Only paid orders can be refunded/
        );
    } finally {
        restoreFind();
        restoreSession();
    }
});

// 6. Rejects orders that have shipped
test("rejects a refund after the order has shipped", async () => {
    const restoreSession = stubSession();

    const shippedOrder = {
        paymentStatus: "paid",
        orderStatus: "shipped",
        refundStatus: "pending",
    };

    const restoreFind = stubMethod(
        Order,
        "findById",
        () => mockOrderQuery(shippedOrder)
    );

    try {
        await assert.rejects(
            () => confirmOrderRefund({
                orderId: VALID_ORDER_ID,
                refundReference: "REF-001",
                refundReason: "Customer cancellation",
            }),
            /not eligible for a pre-shipping refund/
        );
    } finally {
        restoreFind();
        restoreSession();
    }
});

// 7. Requires a pending refund request
test("requires a pending refund request before confirmation", async () => {
    const restoreSession = stubSession();

    const order = {
        paymentStatus: "paid",
        orderStatus: "pending",
        refundStatus: "not_requested",
    };

    const restoreFind = stubMethod(
        Order,
        "findById",
        () => mockOrderQuery(order)
    );

    try {
        await assert.rejects(
            () => confirmOrderRefund({
                orderId: VALID_ORDER_ID,
                refundReference: "REF-001",
                refundReason: "Customer cancellation",
            }),
            /refund request must be pending/
        );
    } finally {
        restoreFind();
        restoreSession();
    }
});

// 8. Successfully processes refund and handles inventory and commissions
test("successfully processes a refund, restores inventory and handles commissions", async () => {
    const orderId = new mongoose.Types.ObjectId();

    const productId = new mongoose.Types.ObjectId();
    const influencerId = new mongoose.Types.ObjectId();
    const assignmentId = new mongoose.Types.ObjectId();

    const paidProductId = new mongoose.Types.ObjectId();
    const paidInfluencerId = new mongoose.Types.ObjectId();
    const paidAssignmentId = new mongoose.Types.ObjectId();

    // First order item: pending commission
    const orderItem = {
        productId,
        name: "Test Product",
        quantity: 2,
        inventoryDeducted: true,
        inventoryRestored: false,
        influencerId,
        influencerAssignmentId: assignmentId,
        commissionStatus: "pending",
    };

    // Second order item: already-paid commission
    const paidOrderItem = {
        productId: paidProductId,
        name: "Another Test Product",
        quantity: 1,
        inventoryDeducted: false,
        inventoryRestored: false,
        influencerId: paidInfluencerId,
        influencerAssignmentId: paidAssignmentId,
        commissionStatus: "paid",
    };

    const order: any = {
        _id: orderId,
        orderNumber: "TEST-001",
        items: [orderItem, paidOrderItem],
        totalAmount: 2000,
        paymentStatus: "paid",
        orderStatus: "processing",
        refundStatus: "pending",
        commissionStatus: "pending",
        save: async () => {},
    };

    const product: any = {
        _id: productId,
        productType: "fashionora",
        sourceType: "fashionora_owned",
    };

    const pendingCommission: any = {
        productId,
        influencerId,
        assignmentId,
        status: "pending",
        commissionAmount: 100,
        recoveryStatus: "not_required",
        recoveryAmount: 0,
        save: async () => {},
    };

    const paidCommission: any = {
        productId: paidProductId,
        influencerId: paidInfluencerId,
        assignmentId: paidAssignmentId,
        status: "paid",
        commissionAmount: 50,
        recoveryStatus: "not_required",
        recoveryAmount: 0,
        save: async () => {},
    };

    let restoredQuantity = 0;

    const restoreOrderFindById = stubMethod(
        Order,
        "findById",
        () => mockOrderQuery(order)
    );

    const restoreOrderFindOne = stubMethod(
        Order,
        "findOne",
        () => mockOrderQuery(null)
    );

    const restoreProductFindById = stubMethod(
        Product,
        "findById",
        () => mockOrderQuery(product)
    );

    const restoreProductUpdateOne = stubMethod(
        Product,
        "updateOne",
        async (_filter: unknown, update: any) => {
            restoredQuantity = update.$inc.stockQuantity;
            return { modifiedCount: 1 };
        }
    );

    const restoreCommissionFind = stubMethod(
        Commission,
        "find",
        () => mockOrderQuery([pendingCommission, paidCommission])
    );

    const restoreStartSession = stubSession();

    try {
        const result = await confirmOrderRefund({
            orderId: String(orderId),
            refundReference: "REFUND-TEST-001",
            refundReason: "Customer cancellation",
        });

        assert.equal(result, order);

        // Inventory restoration
        assert.equal(restoredQuantity, 2);
        assert.equal(orderItem.inventoryRestored, true);

        // Pending commission cancellation
        assert.equal(pendingCommission.status, "cancelled");
        assert.equal(pendingCommission.recoveryStatus, "not_required");
        assert.equal(pendingCommission.recoveryAmount, 0);
        assert.equal(
            pendingCommission.cancellationReason,
            "Customer cancellation"
        );

        // Paid commission remains paid; recovery is tracked separately
        assert.equal(paidCommission.status, "paid");
        assert.equal(paidCommission.recoveryStatus, "pending");
        assert.equal(paidCommission.recoveryAmount, 50);

        // Final order status
        assert.equal(order.paymentStatus, "refunded");
        assert.equal(order.orderStatus, "cancelled");
        assert.equal(order.refundStatus, "processed");
        assert.equal(order.refundAmount, 2000);
        assert.equal(order.refundReference, "REFUND-TEST-001");
        assert.equal(order.refundReason, "Customer cancellation");
        assert.equal(order.commissionStatus, "paid");
    } finally {
        restoreStartSession();
        restoreCommissionFind();
        restoreProductUpdateOne();
        restoreProductFindById();
        restoreOrderFindOne();
        restoreOrderFindById();
    }
});
