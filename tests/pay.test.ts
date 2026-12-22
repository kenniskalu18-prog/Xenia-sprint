import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { signatureOk } from "../lib/pay/verify";
import { packById, toKobo, PACKS } from "../lib/pay/packs";
import { paidAmount } from "../lib/pay/verify";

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
    expect(PACKS.map((p) => [p.gems, toKobo(p.naira)])).toEqual([[3, 10000], [500, 70000], [1200, 205000], [3000, 411000], [6500, 822000]]);
    expect(packById("gems1200")?.gems).toBe(1200);
    expect(packById("hack")).toBeUndefined();
  });
});

import { payText, hmacHex, buildPayUrl } from "../lib/pay/levromart";
describe("levromart signing", () => {
  const p = { ref: "xs_abc123def4", amount: 2050, item: "gems1200", email: "a@b.com", ret: "https://xenia-sprint.vercel.app/shop/paid?ref=xs_abc123def4" };
  it("signs ref|amount|item|email|return with HMAC-SHA256 hex", () => {
    expect(payText(p)).toBe("xs_abc123def4|2050|gems1200|a@b.com|https://xenia-sprint.vercel.app/shop/paid?ref=xs_abc123def4");
    expect(hmacHex(payText(p), "k")).toBe(createHmac("sha256", "k").update(payText(p)).digest("hex"));
  });
  it("puts the same signature in the link, and a changed amount changes it", () => {
    const u = new URL(buildPayUrl(p, "k")); expect(u.searchParams.get("sig")).toBe(hmacHex(payText(p), "k"));
    expect(u.searchParams.get("return")).toBe(p.ret); expect(u.searchParams.get("amount")).toBe("2050");
    expect(hmacHex(payText({ ...p, amount: 1 }), "k")).not.toBe(u.searchParams.get("sig"));
  });
});

describe("paystack fee on the buyer", () => {
  it("compares our price, not the price plus fee", () => {
    expect(paidAmount({ amount: 10153, requested_amount: 10000 })).toBe(10000);
    expect(paidAmount({ amount: 5000, requested_amount: 10000 })).toBe(5000);
    expect(paidAmount({ amount: 10000 })).toBe(10000);
  });
});
