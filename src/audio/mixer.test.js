import { describe, it, expect } from "vitest";
import { equalPowerGains } from "./mixer";

describe("equalPowerGains", () => {
  it("plays only deck A at the left end", () => {
    const { gainA, gainB } = equalPowerGains(0);
    expect(gainA).toBe(1);
    expect(gainB).toBe(0);
  });

  it("plays only deck B at the right end", () => {
    const { gainA, gainB } = equalPowerGains(1);
    // cos(PI/2) in floating point is 6e-17, not exactly 0.
    expect(gainA).toBeCloseTo(0);
    expect(gainB).toBe(1);
  });

  it("keeps both decks at ~0.707 in the middle", () => {
    const { gainA, gainB } = equalPowerGains(0.5);
    expect(gainA).toBeCloseTo(Math.SQRT1_2);
    expect(gainB).toBeCloseTo(Math.SQRT1_2);
  });

  it("keeps total power constant across the whole fader", () => {
    for (let step = 0; step <= 10; step++) {
      const { gainA, gainB } = equalPowerGains(step / 10);
      expect(gainA ** 2 + gainB ** 2).toBeCloseTo(1);
    }
  });

  it("scales each side by its deck volume", () => {
    const { gainA, gainB } = equalPowerGains(0.5, 0.5, 0.2);
    expect(gainA).toBeCloseTo(Math.SQRT1_2 * 0.5);
    expect(gainB).toBeCloseTo(Math.SQRT1_2 * 0.2);
  });

  it("clamps positions outside 0..1", () => {
    expect(equalPowerGains(-1)).toEqual(equalPowerGains(0));
    expect(equalPowerGains(7)).toEqual(equalPowerGains(1));
  });
});