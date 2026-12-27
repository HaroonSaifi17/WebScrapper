const test = require("node:test");
const assert = require("node:assert/strict");
const { optionIndex } = require("./index");

test("numeric, uppercase and lowercase answers become zero-based indices", () => {
  assert.equal(optionIndex("Answer: (A)"), 0);
  assert.equal(optionIndex("b"), 1);
  assert.equal(optionIndex("Answer: 4"), 3);
});

test("invalid and missing options are skipped", () => {
  for (const value of ["", "5", "0", "e", "14", "unknown"]) {
    assert.equal(optionIndex(value), -1);
  }
});
