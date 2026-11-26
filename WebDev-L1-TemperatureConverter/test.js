// Run with: node test.js
const assert = require("assert");
const { convertAll, validate, verdict } = require("./script.js");

// Known conversions
assert.deepStrictEqual(convertAll(0, "C"), { C: 0, F: 32, K: 273.15 });
assert.deepStrictEqual(convertAll(100, "C"), { C: 100, F: 212, K: 373.15 });
assert.deepStrictEqual(convertAll(98.6, "F"), { C: 37, F: 98.6, K: 310.15 });
assert.deepStrictEqual(convertAll(-40, "F"), { C: -40, F: -40, K: 233.15 });
assert.deepStrictEqual(convertAll(0, "K"), { C: -273.15, F: -459.67, K: 0 });
assert.deepStrictEqual(convertAll(-459.67, "F"), { C: -273.15, F: -459.67, K: 0 }); // no -0 or float noise

// Validation: non-numeric input is rejected
for (const bad of ["", "   ", "abc", "12abc", "1.2.3", "--5", "0x10", "1e3", "NaN", "Infinity"]) {
  assert.strictEqual(validate(bad, "C").ok, false, `should reject "${bad}"`);
}
for (const good of ["12", "-4.5", "+.75", "98.6", " 36 ", "5."]) {
  assert.strictEqual(validate(good, "C").ok, true, `should accept "${good}"`);
}

// Validation: absolute zero is the floor in every unit
assert.strictEqual(validate("-273.15", "C").ok, true);
assert.strictEqual(validate("-273.16", "C").ok, false);
assert.strictEqual(validate("-459.67", "F").ok, true);
assert.strictEqual(validate("-460", "F").ok, false);
assert.strictEqual(validate("0", "K").ok, true);
assert.strictEqual(validate("-0.01", "K").ok, false);
assert.match(validate("-300", "C").error, /absolute zero/);

// Verdict covers the edges
assert.match(verdict(-273.15), /Absolute zero/);
assert.match(verdict(100), /Chai/);
assert.match(verdict(37), /body temperature/);
assert.match(verdict(40), /Nashik in May/);

console.log("All temperature converter tests passed.");
