import { test } from "node:test";
import assert from "node:assert/strict";
import { compareUpstream } from "../.github/scripts/check-upstream.mjs";

const manifest = (verified, maximum) => ({
  compatibility: { minimum: maximum, verified: maximum, maximum },
  relationships: {
    systems: [{ id: "cyberpunk-red-core", compatibility: { verified } }],
  },
});

test("compareUpstream is quiet when module.json matches the latest release", () => {
  assert.deepEqual(
    compareUpstream(manifest("0.93.2", "13"), "v0.93.2", { maximum: 13 }),
    [],
  );
});

test("compareUpstream reports a newer CPR release", () => {
  const drift = compareUpstream(manifest("0.92.4", "13"), "v0.93.2", {
    maximum: 13,
  });
  assert.equal(drift.length, 1);
  assert.match(drift[0], /0\.93\.2 is the latest release.*0\.92\.4/);
});

test("compareUpstream reports a Foundry generation change", () => {
  const drift = compareUpstream(manifest("0.92.4", "12"), "v0.93.2", {
    maximum: 13,
  });
  assert.equal(drift.length, 2);
  assert.match(drift[1], /Foundry up to 13; module.json's maximum is 12/);
});

test("compareUpstream compares Foundry generations, not builds", () => {
  assert.deepEqual(
    compareUpstream(manifest("0.93.2", "13"), "v0.93.2", { maximum: "13.351" }),
    [],
  );
  assert.deepEqual(
    compareUpstream(manifest("0.93.2", "13"), "v0.93.2", {}),
    [],
  );
});

test("compareUpstream handles a manifest with no CPR relationship", () => {
  const drift = compareUpstream({ compatibility: {} }, "v0.93.2", {});
  assert.match(drift[0], /verified with nothing/);
});
