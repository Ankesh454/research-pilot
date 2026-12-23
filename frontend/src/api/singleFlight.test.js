import test from "node:test";
import assert from "node:assert/strict";
import { createSingleFlight } from "./singleFlight.js";

test("concurrent refresh callers share one in-flight operation", async () => {
  const runSingleFlight = createSingleFlight();
  let calls = 0;
  let release;
  const operation = () => {
    calls += 1;
    return new Promise((resolve) => { release = () => resolve("rotated"); });
  };

  const first = runSingleFlight(operation);
  const second = runSingleFlight(operation);
  await Promise.resolve();
  assert.equal(calls, 1);
  release();
  assert.deepEqual(await Promise.all([first, second]), ["rotated", "rotated"]);
});

test("single-flight allows a later refresh after the previous one settles", async () => {
  const runSingleFlight = createSingleFlight();
  assert.equal(await runSingleFlight(() => "first"), "first");
  assert.equal(await runSingleFlight(() => "second"), "second");
});
