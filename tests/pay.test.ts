import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { signatureOk } from "../lib/pay/verify";
import { packById, toKobo, PACKS } from "../lib/pay/packs";

const sign = (raw: string, k: string) => createHmac("sha512", k).update(raw).digest("hex");
describe("paystack signature", () => {
  const raw = '{"event":"charge.success","data":{"reference":"xs_abc"}}';
  it("accepts a correct signature", () => expect(signatureOk(raw, sign(raw, "sk_test_x"), "sk_test_x")).toBe(true));
  it("rejects a tampered body", () => expect(signatureOk(raw + " ", sign(raw, "sk_test_x"), "sk_test_x")).toBe(false));
  it("rejects a wrong key, missing or short header", () => {
    expect(signatureOk(raw, sign(raw, "other"), "sk_test_x")).toBe(false);
    expect(signatureOk(raw, null, "sk_test_x")).toBe(false);
    expect(signatureOk(raw, "abc", "sk_test_x")).toBe(false);
  });
});
describe("packs", () => {
  it("prices are fixed on the server", () => {
    expect(PACKS.map((p) => [p.gems, toKobo(p.naira)])).toEqual([[500, 70000], [1200, 205000], [3000, 411000], [6500, 822000]]);
    expect(packById("gems1200")?.gems).toBe(1200);
    expect(packById("hack")).toBeUndefined();
  });
});
