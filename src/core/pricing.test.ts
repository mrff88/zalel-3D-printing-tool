import { describe, expect, it } from "vitest";
import { calculatePrice, type PricingInput } from "./pricing";

function base(overrides: Partial<PricingInput> = {}): PricingInput {
  return {
    resinMl: "100",
    printHours: "5",
    laborMinutes: "15",
    partsInJob: "1",
    resinPricePerLiter: "40",
    printerWatts: "100",
    electricityRateKwh: "0.20",
    printerPrice: "400",
    printerLifespanHours: "2000",
    lcdCost: "100",
    lcdLifespanHours: "2000",
    fepCost: "10",
    printsPerFep: "50",
    ipaPricePerLiter: "10",
    ipaMlPerPrint: "50",
    glovesMiscPerPrint: "0.25",
    laborHourlyRate: "20",
    failurePct: "10",
    markupPct: "100",
    roundingStep: "0.01",
    ...overrides,
  };
}

describe("print pricing calculator", () => {
  it("matches the worked example in docs/domain/pricing-math.md", () => {
    const result = calculatePrice(base());
    expect(result).toMatchObject({
      ok: true,
      breakdown: {
        resin: "4.00",
        electricity: "0.10",
        depreciation: "1.00",
        lcdWear: "0.25",
        fepWear: "0.20",
        printSubtotal: "5.55",
        failureBuffer: "0.56",
        ipa: "0.50",
        glovesMisc: "0.25",
        consumables: "0.75",
        labor: "5.00",
        totalCost: "11.86",
      },
      sellingPriceExact: "23.71",
      sellingPriceRounded: "23.71",
      profitRounded: "11.86",
      partsInJob: 1,
      perPartExact: null,
      perPartRounded: null,
    });
  });

  it("rounds selling price half-up to 0.50 and 1.00 steps", () => {
    const half = calculatePrice(base({ roundingStep: "0.50" }));
    const whole = calculatePrice(base({ roundingStep: "1.00" }));
    expect(half).toMatchObject({
      ok: true,
      sellingPriceExact: "23.71",
      sellingPriceRounded: "23.50",
    });
    expect(whole).toMatchObject({
      ok: true,
      sellingPriceExact: "23.71",
      sellingPriceRounded: "24.00",
    });
  });

  it("computes per-part price when partsInJob > 1", () => {
    const result = calculatePrice(base({ partsInJob: "4", roundingStep: "0.50" }));
    expect(result).toMatchObject({
      ok: true,
      partsInJob: 4,
      perPartExact: "5.93",
      perPartRounded: "6.00",
    });
  });

  it("handles zero optional costs cleanly even when lifespans are zero", () => {
    const result = calculatePrice(
      base({
        printerPrice: "0",
        printerLifespanHours: "0",
        lcdCost: "0",
        lcdLifespanHours: "0",
        fepCost: "0",
        printsPerFep: "0",
        ipaPricePerLiter: "0",
        glovesMiscPerPrint: "0",
        laborHourlyRate: "0",
        failurePct: "0",
        markupPct: "0",
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      breakdown: {
        resin: "4.00",
        electricity: "0.10",
        totalCost: "4.10",
      },
      sellingPriceRounded: "4.10",
      profitRounded: "0.00",
    });
  });

  it("rejects invalid inputs", () => {
    expect(calculatePrice(base({ resinMl: "" }))).toMatchObject({
      ok: false,
      error: "missing-input",
    });
    expect(calculatePrice(base({ resinMl: "-5" }))).toMatchObject({
      ok: false,
      error: "negative-number",
    });
    expect(calculatePrice(base({ partsInJob: "0" }))).toMatchObject({
      ok: false,
      error: "invalid-parts",
    });
    expect(calculatePrice(base({ partsInJob: "1.5" }))).toMatchObject({
      ok: false,
      error: "invalid-parts",
    });
    expect(calculatePrice(base({ failurePct: "100" }))).toMatchObject({
      ok: false,
      error: "invalid-failure",
    });
    expect(calculatePrice(base({ printerLifespanHours: "0" }))).toMatchObject({
      ok: false,
      error: "invalid-lifespan",
    });
    expect(calculatePrice(base({ roundingStep: "0.25" }))).toMatchObject({
      ok: false,
      error: "invalid-step",
    });
  });
});
