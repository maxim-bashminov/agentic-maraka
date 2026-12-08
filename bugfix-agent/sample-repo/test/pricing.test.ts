import { test } from "node:test";
import assert from "node:assert/strict";
import { subtotal, applyCoupon, checkoutTotal, type LineItem } from "../src/pricing.ts";

const cart: LineItem[] = [
    { sku: "MUG", unitPriceCents: 1200, quantity: 2 },
    { sku: "TEE", unitPriceCents: 2500, quantity: 1 },
];

test("subtotal multiplies by quantity", () => {
    assert.equal(subtotal(cart), 4900);
});

test("numeric coupon applies percentage", () => {
    assert.equal(applyCoupon(10000, { code: "TEN", percentOff: 10 }), 9000);
});

test("coupon below minimum subtotal is ignored", () => {
    assert.equal(applyCoupon(1000, { code: "BIG", percentOff: 50, minSubtotalCents: 5000 }), 1000);
});

test("string coupon from CMS applies percentage", () => {
    assert.equal(applyCoupon(10000, { code: "SPRING15", percentOff: "15%" }), 8500);
});

test("checkout total with CMS coupon and tax", () => {
    // 4900 * 0.85 = 4165, * 1.08 tax = 4498.2 -> 4498
    assert.equal(checkoutTotal(cart, { code: "SPRING15", percentOff: "15%" }, 0.08), 4498);
});
