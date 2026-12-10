import { describe, expect, test } from "bun:test";
import { SMALL_BUSINESS_SETUP } from "../src/lib/consultingServices";

describe("small-business setup pricing", () => {
  test("the starting price is 999 US dollars", () => {
    expect(SMALL_BUSINESS_SETUP.startingPrice).toBe(999);
    expect(SMALL_BUSINESS_SETUP.currency).toBe("USD");
  });
});