import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  MAX_WEIGHT,
  digestToInt,
  getCombinedRandom,
  splitUniverse,
} from "./calculation.js";

const staticNistBeacon = async () => ({
  contribution: "nist:" + "ab".repeat(64),
  source: "NIST beacon",
  quantum: false,
  fresh: false,
  pulseId: "chain 2 / pulse 100",
});

const staticCurbyQBeacon = async () => ({
  contribution: "curbyq:" + "cd".repeat(32),
  source: "CURBy-Q beacon",
  quantum: true,
  fresh: false,
  pulseId: "round 42",
});

const freshQuantumSource = async () => ({
  contribution: "qv:" + Math.floor(Math.random() * 2147483647),
  source: "quantum vacuum",
  quantum: true,
  fresh: true,
  pulseId: null,
});

test("Bug 1: identical beacon-only splits give independent results and are not labeled quantum", async () => {
  const sources = [staticNistBeacon, staticCurbyQBeacon];

  const a = await splitUniverse(1, 1, { sources });
  const b = await splitUniverse(1, 1, { sources });

  assert.equal(a.quantum, false);
  assert.equal(b.quantum, false);
  assert.equal(a.source, "signed randomness");
  assert.notEqual(a.localSalt, b.localSalt);
  assert.notEqual(a.hash, b.hash);
  assert.notEqual(a.value, b.value);

  // Over 30 draws with identical beacon pulses, both winners must appear
  const winners = new Set();
  for (let i = 0; i < 30; i++) {
    const r = await splitUniverse(1, 1, { sources });
    assert.equal(r.quantum, false);
    winners.add(r.winner);
  }
  assert.equal(winners.size, 2, "beacon-only draws should not repeat the same winner every time");
});

test("Bug 1: fresh quantum source labels the draw quantum", async () => {
  const r = await splitUniverse(1, 1, { sources: [staticNistBeacon, freshQuantumSource] });
  assert.equal(r.quantum, true);
  assert.equal(r.source, "⚛ quantum measurement");
  assert.deepEqual(r.sources, ["NIST beacon", "quantum vacuum"]);
});

test("Bug 2: huge weights are clamped to MAX_WEIGHT and produce balanced draws", async () => {
  const huge = "99999999999999999999";
  const winners = new Set();
  for (let i = 0; i < 40; i++) {
    const r = await splitUniverse(huge, huge, { sources: [staticNistBeacon] });
    assert.equal(r.total, MAX_WEIGHT * 2);
    assert.equal(r.p1, 50);
    assert.equal(r.p2, 50);
    winners.add(r.winner);
  }
  assert.equal(winners.size, 2, "equal huge weights must not always pick option 1");
});

test("Chi-square goodness-of-fit over weighted draws matches expected weights (3:1)", async () => {
  const N = 2000;
  const w1 = 3;
  const w2 = 1;
  let count1 = 0;

  for (let i = 0; i < N; i++) {
    const r = await splitUniverse(w1, w2, { sources: [staticNistBeacon] });
    if (r.winner === 1) count1 += 1;
  }

  const count2 = N - count1;
  const exp1 = N * (w1 / (w1 + w2));
  const exp2 = N * (w2 / (w1 + w2));
  const chiSq = (count1 - exp1) ** 2 / exp1 + (count2 - exp2) ** 2 / exp2;

  // df = 1, critical value at p = 0.0001 is 15.14
  assert.ok(
    chiSq < 15.14,
    `chi-square too high (${chiSq.toFixed(2)}): got ${count1}/${count2}, expected ${exp1}/${exp2}`
  );
});

test("Transparency: SHA-256 hash, 48-bit value, and draw can be independently recomputed", async () => {
  const r = await splitUniverse(7, 3, { sources: [staticNistBeacon, freshQuantumSource] });

  const expectedHash = createHash("sha256").update(r.combined).digest("hex");
  assert.equal(r.hash, expectedHash);

  const recomputed = await digestToInt(r.combined);
  assert.equal(recomputed.hash, r.hash);
  assert.equal(recomputed.value, r.value);
  assert.equal((r.value % r.total) + 1, r.draw);
  assert.equal(r.w1, 7);
  assert.equal(r.w2, 3);
  assert.equal(r.winner, r.draw <= r.w1 ? 1 : 2);
  assert.equal(r.contributors.length, 2);
  assert.equal(r.contributors[0].pulseId, "chain 2 / pulse 100");
});

test("Deadline: slow hanging source does not block fast sources past deadlineMs", async () => {
  const hangingSource = () => new Promise(() => {});
  const start = Date.now();
  const combined = await getCombinedRandom({
    sources: [staticNistBeacon, hangingSource],
    deadlineMs: 80,
  });
  const elapsed = Date.now() - start;

  assert.ok(combined, "fast source should be returned at deadline");
  assert.deepEqual(combined.names, ["NIST beacon"]);
  assert.ok(elapsed < 500, `expected deadline ~80ms, took ${elapsed}ms`);
});

test("Fallback: when all sources fail, falls back to device RNG labeled not quantum", async () => {
  const failing = async () => {
    throw new Error("network down");
  };
  const r = await splitUniverse(1, 1, { sources: [failing] });

  assert.equal(r.quantum, false);
  assert.equal(r.source, "device RNG (not quantum)");
  assert.deepEqual(r.sources, []);
  assert.ok(r.hash && r.hash.length === 64);
  assert.ok(r.combined.startsWith("local:"));
});
