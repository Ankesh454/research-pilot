import test from "node:test";
import assert from "node:assert/strict";
import {
    deriveReplacementToken,
    isWithinRotationGrace,
    ROTATION_RETRY_GRACE_MS
} from "../src/utils/refreshRotation.js";

const token = "a".repeat(128);
const secret = "test-secret-not-used-outside-this-test";
const replacedAt = new Date("2026-12-23T00:00:00.000Z");

test("concurrent retries derive the same replacement token", () => {
    const first = deriveReplacementToken(token, "session-1", replacedAt, secret);
    const retry = deriveReplacementToken(token, "session-1", replacedAt, secret);
    assert.equal(first, retry);
    assert.equal(first.length, 128);
});

test("replacement tokens differ across sessions, times, and refresh credentials", () => {
    const original = deriveReplacementToken(token, "session-1", replacedAt, secret);
    assert.notEqual(deriveReplacementToken(token, "session-2", replacedAt, secret), original);
    assert.notEqual(deriveReplacementToken(token, "session-1", new Date(replacedAt.getTime() + 1), secret), original);
    assert.notEqual(deriveReplacementToken(`${token}b`, "session-1", replacedAt, secret), original);
});

test("rotation retry grace is bounded and rejects times before rotation", () => {
    assert.equal(isWithinRotationGrace(replacedAt, new Date(replacedAt.getTime() + ROTATION_RETRY_GRACE_MS)), true);
    assert.equal(isWithinRotationGrace(replacedAt, new Date(replacedAt.getTime() + ROTATION_RETRY_GRACE_MS + 1)), false);
    assert.equal(isWithinRotationGrace(replacedAt, new Date(replacedAt.getTime() - 1)), false);
});
