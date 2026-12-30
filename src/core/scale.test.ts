import { describe, expect, it } from "vitest";
import { convert, type ConvertInput } from "./scale";

function base(overrides: Partial<ConvertInput> = {}): ConvertInput {
  const scales = { height: "64", width: "64", depth: "64" };
  return {
    direction: "real-to-model",
    measurement: "2",
    inputUnit: "m",
    outputUnit: "mm",
    uniform: true,
    axis: null,
    source: { ...scales },
    target: { ...scales },
    shrinkage: "0",
    roundingStep: "0.01",
    ...overrides,
  };
}

describe("scale converter", () => {
  it("converts 2 m at 1/64 to 31.25 mm", () => {
    const result = convert(base());
    expect(result).toMatchObject({
      ok: true,
      nominalExact: "31.25",
      nominalRounded: "31.25",
      compensatedExact: null,
      compensatedRounded: null,
    });
    if (result.ok) expect(result.formula).toBe("2000 mm × (1 / 64) = 31.25 mm");
  });

  it("converts 31.25 mm at 1/64 back to 2 m and ignores shrinkage", () => {
    const result = convert(
      base({
        direction: "model-to-real",
        measurement: "31.25",
        inputUnit: "mm",
        outputUnit: "m",
        shrinkage: "1.5",
        source: { height: "64", width: "64", depth: "64" },
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      nominalExact: "2",
      nominalRounded: "2",
      compensatedExact: null,
      finishedPartNote: true,
    });
  });

  it("converts 180 mm from 1/35 to 1/16", () => {
    const result = convert(
      base({
        direction: "scale-to-scale",
        measurement: "180",
        inputUnit: "mm",
        source: { height: "35", width: "35", depth: "35" },
        target: { height: "16", width: "16", depth: "16" },
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      nominalExact: "393.75",
      nominalRounded: "393.75",
    });
  });

  it("compensates 2 m at 1/64 for 1% shrinkage", () => {
    const result = convert(base({ shrinkage: "1" }));
    expect(result).toMatchObject({
      ok: true,
      nominalExact: "31.25",
      nominalRounded: "31.25",
      compensatedExact: "31.565657",
      compensatedRounded: "31.57",
    });
    if (result.ok) {
      expect(result.formula).toContain("31.25 mm / 0.99 = 31.565657 mm");
    }
  });

  it("rounds 31.25 mm half-up to 0.5 mm and 1 mm", () => {
    const half = convert(base({ roundingStep: "0.5" }));
    const whole = convert(base({ roundingStep: "1" }));
    expect(half).toMatchObject({ ok: true, nominalRounded: "31.5" });
    expect(whole).toMatchObject({ ok: true, nominalRounded: "31" });
  });

  it("uses the height denominator when axes differ", () => {
    const result = convert(
      base({
        measurement: "180",
        inputUnit: "cm",
        uniform: false,
        axis: "height",
        target: { height: "12", width: "10", depth: "12" },
      }),
    );
    expect(result).toMatchObject({ ok: true, nominalExact: "150", nominalRounded: "150" });
  });

  it("converts 15 cm at 1/24 into mm and cm", () => {
    const mm = convert(
      base({
        measurement: "15",
        inputUnit: "cm",
        target: { height: "24", width: "24", depth: "24" },
      }),
    );
    const cm = convert(
      base({
        measurement: "15",
        inputUnit: "cm",
        outputUnit: "cm",
        target: { height: "24", width: "24", depth: "24" },
      }),
    );
    expect(mm).toMatchObject({ ok: true, nominalExact: "6.25" });
    expect(cm).toMatchObject({ ok: true, nominalExact: "0.625" });
  });

  it("accepts a custom denominator of 76.2", () => {
    const result = convert(
      base({
        measurement: "100",
        inputUnit: "mm",
        target: { height: "76.2", width: "76.2", depth: "76.2" },
      }),
    );
    expect(result).toMatchObject({
      ok: true,
      nominalExact: "1.312336",
      nominalRounded: "1.31",
    });
  });

  it("keeps zero as zero", () => {
    const result = convert(
      base({
        measurement: "0",
        inputUnit: "mm",
        target: { height: "12", width: "12", depth: "12" },
      }),
    );
    expect(result).toMatchObject({ ok: true, nominalExact: "0", nominalRounded: "0" });
  });

  it("rejects invalid numbers and a missing axis", () => {
    expect(convert(base({ measurement: "-1" })).ok).toBe(false);
    expect(convert(base({ measurement: "" }))).toMatchObject({
      ok: false,
      error: "missing-measurement",
    });
    expect(convert(base({ target: { height: "0", width: "0", depth: "0" } }))).toMatchObject({
      ok: false,
      error: "invalid-denominator",
    });
    expect(convert(base({ target: { height: "-2", width: "-2", depth: "-2" } }))).toMatchObject({
      ok: false,
      error: "invalid-denominator",
    });
    expect(convert(base({ shrinkage: "-1" }))).toMatchObject({
      ok: false,
      error: "invalid-shrinkage",
    });
    expect(convert(base({ shrinkage: "100" }))).toMatchObject({
      ok: false,
      error: "invalid-shrinkage",
    });
    expect(
      convert(
        base({
          uniform: false,
          axis: null,
          target: { height: "12", width: "10", depth: "12" },
        }),
      ),
    ).toMatchObject({ ok: false, error: "missing-axis" });
  });
});
