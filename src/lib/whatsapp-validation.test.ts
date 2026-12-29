import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { isValidWhatsapp, maskWhatsappInput } from "./whatsapp-validation";

describe("Brazilian WhatsApp contact validation", () => {
  test("requires a value and eleven national digits", () => {
    for (const value of ["", "   ", "98765432", "1198765432", "119876543210", "55119876543210"]) assert.equal(isValidWhatsapp(value), false, value);
  });
  test("accepts only actual Brazilian DDDs including national DDD 55", () => {
    for (const ddd of ["11", "21", "37", "55", "61", "99"]) assert.equal(isValidWhatsapp(`${ddd}987654321`), true, ddd);
    for (const ddd of ["00", "10", "20", "23", "25", "26", "29", "36", "39", "50", "52", "56", "70", "72", "76", "78", "80", "90"]) assert.equal(isValidWhatsapp(`${ddd}987654321`), false, ddd);
  });
  test("requires 9 after DDD and rejects landlines", () => {
    assert.equal(isValidWhatsapp("1134567890"), false);
    assert.equal(isValidWhatsapp("11887654321"), false);
  });
  test("ignores allowed formatting and accepts optional country prefix", () => {
    for (const value of ["11987654321", "(11) 98765-4321", "11.98765.4321", "+55 (11) 98765-4321", "5511987654321", "+55 (55) 98765-4321", " +55 (11) 98765-4321 "]) assert.equal(isValidWhatsapp(value), true, value);
  });
  test("rejects repeated digits and obvious whole-number sequences", () => {
    for (const value of ["11111111111", "99999999999", "00000000000", "12345678901", "12345678912", "98765432198"]) assert.equal(isValidWhatsapp(value), false, value);
    assert.equal(isValidWhatsapp("11987654321"), true);
  });
  test("does not turn letters, extra digits or a foreign prefix into a valid phone", () => {
    for (const value of ["abc11987654321", "+1 11987654321", "+11987654321", "+55987654321", "11987654321 ext 9", "11/98765/4321", "++5511987654321"]) assert.equal(isValidWhatsapp(value), false, value);
  });
  test("keeps the existing mask without silently truncating invalid input", () => {
    assert.equal(maskWhatsappInput("+55 (11) 98765-4321"), "(11) 98765-4321");
    assert.equal(maskWhatsappInput("119876543210"), "119876543210");
    assert.equal(maskWhatsappInput("abc11987654321"), "abc11987654321");
    assert.equal(maskWhatsappInput("55"), "(55");
  });
});