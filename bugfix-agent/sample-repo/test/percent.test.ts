import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePercent } from "../src/util/percent.ts";

test("parsePercent handles whole-number percentages", () => {
    assert.equal(parsePercent(15), 0.15);
});

test("parsePercent passes through fractions", () => {
    assert.equal(parsePercent(0.15), 0.15);
});

test("parsePercent handles percent strings", () => {
    assert.equal(parsePercent("12.5%"), 0.125);
});

test("parsePercent rejects garbage", () => {
    assert.throws(() => parsePercent("abc"));
});
