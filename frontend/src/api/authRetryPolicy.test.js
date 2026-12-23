import test from "node:test";
import assert from "node:assert/strict";
import { shouldRefreshAfterUnauthorized } from "./authRetryPolicy.js";

test("login and registration never trigger refresh", () => {
  for (const path of ["/auth/login", "/api/auth/login", "/auth/register", "https://app.example/api/auth/register"]) {
    assert.equal(shouldRefreshAfterUnauthorized(path), false, path);
  }
});

test("refresh and logout never recursively trigger refresh", () => {
  assert.equal(shouldRefreshAfterUnauthorized("/auth/refresh"), false);
  assert.equal(shouldRefreshAfterUnauthorized("/auth/logout"), false);
});

test("protected and session verification requests can use refresh", () => {
  assert.equal(shouldRefreshAfterUnauthorized("/auth/me"), true);
  assert.equal(shouldRefreshAfterUnauthorized("/documents"), true);
  assert.equal(shouldRefreshAfterUnauthorized("/conversations/123/messages"), true);
});

test("unknown request URLs do not start a refresh", () => {
  assert.equal(shouldRefreshAfterUnauthorized(""), false);
});
