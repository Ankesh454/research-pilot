import { createHmac } from "node:crypto";

export const ROTATION_RETRY_GRACE_MS = 10_000;

export const deriveReplacementToken = (refreshToken, sessionId, replacedAt, secret) =>
    createHmac("sha512", secret)
        .update(`research-pilot-refresh-rotation-v1:${sessionId}:${replacedAt.getTime()}:${refreshToken}`)
        .digest("hex");

export const isWithinRotationGrace = (replacedAt, now) =>
    replacedAt instanceof Date &&
    now.getTime() >= replacedAt.getTime() &&
    now.getTime() - replacedAt.getTime() <= ROTATION_RETRY_GRACE_MS;
