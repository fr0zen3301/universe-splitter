import test from "node:test";
import assert from "node:assert/strict";
import { isWinter } from "./season.js";

test("isWinter returns true for Dec, Jan, Feb and false for other months", () => {
  assert.equal(isWinter(new Date(2026, 11, 1)), true);  // Dec
  assert.equal(isWinter(new Date(2026, 0, 15)), true);  // Jan
  assert.equal(isWinter(new Date(2026, 1, 28)), true);  // Feb

  for (const month of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    assert.equal(isWinter(new Date(2026, month, 15)), false, `month ${month} should not be winter`);
  }
});
