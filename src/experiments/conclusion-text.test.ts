import { describe, expect, it } from "vitest";
import { joinAz, rank } from "./conclusion-text";

describe("joinAz", () => {
  it("joins Azerbaijani lists", () => {
    expect(joinAz([])).toBe("");
    expect(joinAz(["Qış"])).toBe("Qış");
    expect(joinAz(["Qış", "Payız"])).toBe("Qış və Payız");
    expect(joinAz(["Qış", "Yaz", "Payız"])).toBe("Qış, Yaz və Payız");
  });
});

describe("rank", () => {
  const S = ["Qış", "Yaz", "Yay", "Payız"];

  it("reports every tied leader, never just the first", () => {
    const r = rank(S, [8, 7, 7, 8]);
    expect(r.top).toEqual(["Qış", "Payız"]);
    expect(r.low).toEqual(["Yaz", "Yay"]);
    expect(r.allEqual).toBe(false);
  });

  it("detects all-equal counts", () => {
    expect(rank(S, [5, 5, 5, 5]).allEqual).toBe(true);
  });

  it("lists zero counts (one answer: three seasons empty)", () => {
    const r = rank(S, [0, 0, 1, 0]);
    expect(r.top).toEqual(["Yay"]);
    expect(r.zero).toEqual(["Qış", "Yaz", "Payız"]);
    expect(r.low).toEqual(["Qış", "Yaz", "Payız"]);
  });

  it("treats float noise as equal", () => {
    expect(rank(["a", "b"], [0.1 + 0.2, 0.3]).allEqual).toBe(true);
  });
});
