import Decimal from "decimal.js";

/**
 * Calculation spec: docs/domain/scale-math.md
 * Nominal mm = input mm × (N_source / N_target)
 * Compensated mm = nominal mm / (1 - s/100), only for a model-size target.
 */

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export const PRESETS = [6, 12, 16, 24, 25, 32, 35, 43, 48, 64, 72, 87, 144] as const;

export const ROUNDING_STEPS = ["0.01", "0.1", "0.5", "1"] as const;

export type Unit = "mm" | "cm" | "m";
export type Axis = "height" | "width" | "depth";
export type Direction = "real-to-model" | "model-to-real" | "scale-to-scale";
export type RoundingStep = (typeof ROUNDING_STEPS)[number];

export type AxisScales = {
  height: string;
  width: string;
  depth: string;
};

export type ConvertInput = {
  direction: Direction;
  measurement: string;
  inputUnit: Unit;
  outputUnit: Unit;
  uniform: boolean;
  axis: Axis | null;
  source: AxisScales;
  target: AxisScales;
  shrinkage: string;
  roundingStep: string;
};

export type ScaleError =
  | "missing-measurement"
  | "invalid-measurement"
  | "invalid-denominator"
  | "invalid-shrinkage"
  | "missing-axis"
  | "invalid-step";

export type ConvertSuccess = {
  ok: true;
  nominalExact: string;
  nominalRounded: string;
  compensatedExact: string | null;
  compensatedRounded: string | null;
  formula: string;
  outputUnit: Unit;
  finishedPartNote: boolean;
};

export type ConvertResult = ConvertSuccess | { ok: false; error: ScaleError };

const UNIT_FACTOR: Record<Unit, string> = {
  mm: "1",
  cm: "10",
  m: "1000",
};

const AXES: Axis[] = ["height", "width", "depth"];

export function convert(input: ConvertInput): ConvertResult {
  if (!isRoundingStep(input.roundingStep)) {
    return { ok: false, error: "invalid-step" };
  }

  const measurement = parseDecimal(input.measurement);
  if (measurement.kind === "empty") return { ok: false, error: "missing-measurement" };
  if (measurement.kind === "invalid") return { ok: false, error: "invalid-measurement" };
  if (measurement.value.isNeg()) return { ok: false, error: "invalid-measurement" };

  const shrinkage = parseDecimal(input.shrinkage);
  if (shrinkage.kind !== "value" || shrinkage.value.isNeg() || shrinkage.value.gte(100)) {
    return { ok: false, error: "invalid-shrinkage" };
  }

  const roles = activeRoles(input.direction);
  const parsed = new Map<(typeof roles)[number], Record<Axis, Decimal>>();

  for (const role of roles) {
    const scales = input[role];
    const record = {} as Record<Axis, Decimal>;
    for (const axis of axesToRead(input.uniform)) {
      const parsedN = parseDecimal(scales[axis]);
      if (parsedN.kind !== "value" || parsedN.value.lte(0)) {
        return { ok: false, error: "invalid-denominator" };
      }
      record[axis] = parsedN.value;
    }
    if (input.uniform) {
      record.width = record.height;
      record.depth = record.height;
    }
    parsed.set(role, record);
  }

  const needsAxis = roles.some((role) => axesDiffer(parsed.get(role)!));
  if (!input.uniform && needsAxis && input.axis === null) {
    return { ok: false, error: "missing-axis" };
  }

  const axis: Axis = input.uniform || input.axis === null ? "height" : input.axis;
  const nSource = sourceDenominator(input.direction, parsed.get("source"), axis);
  const nTarget = targetDenominator(input.direction, parsed.get("target"), axis);

  const inputMm = measurement.value.mul(UNIT_FACTOR[input.inputUnit]);
  const nominalMm = inputMm.mul(nSource).div(nTarget);
  const step = new Decimal(input.roundingStep);
  const nominalRoundedMm = roundHalfUp(nominalMm, step);

  const showCompensated = !nTarget.eq(1) && shrinkage.value.gt(0);
  const factor = new Decimal(1).minus(shrinkage.value.div(100));
  const compensatedMm = showCompensated ? nominalMm.div(factor) : null;
  const compensatedRoundedMm =
    compensatedMm === null ? null : roundHalfUp(compensatedMm, step);

  const nominalExact = formatOutput(nominalMm, input.outputUnit);
  const nominalRounded = formatOutput(nominalRoundedMm, input.outputUnit);
  const compensatedExact =
    compensatedMm === null ? null : formatOutput(compensatedMm, input.outputUnit);
  const compensatedRounded =
    compensatedRoundedMm === null
      ? null
      : formatOutput(compensatedRoundedMm, input.outputUnit);

  const formula = buildFormula({
    inputMm,
    nSource,
    nTarget,
    nominalMm,
    outputUnit: input.outputUnit,
    nominalExact,
    showCompensated,
    factor,
    compensatedMm,
    compensatedExact,
  });

  return {
    ok: true,
    nominalExact,
    nominalRounded,
    compensatedExact,
    compensatedRounded,
    formula,
    outputUnit: input.outputUnit,
    finishedPartNote: input.direction === "model-to-real",
  };
}

function sourceDenominator(
  direction: Direction,
  source: Record<Axis, Decimal> | undefined,
  axis: Axis,
): Decimal {
  if (direction === "real-to-model") return new Decimal(1);
  return source![axis];
}

function targetDenominator(
  direction: Direction,
  target: Record<Axis, Decimal> | undefined,
  axis: Axis,
): Decimal {
  if (direction === "model-to-real") return new Decimal(1);
  return target![axis];
}

function activeRoles(direction: Direction): Array<"source" | "target"> {
  if (direction === "real-to-model") return ["target"];
  if (direction === "model-to-real") return ["source"];
  return ["source", "target"];
}

function axesToRead(uniform: boolean): Axis[] {
  return uniform ? ["height"] : AXES;
}

function axesDiffer(scales: Record<Axis, Decimal>): boolean {
  return !scales.width.eq(scales.height) || !scales.depth.eq(scales.height);
}

function roundHalfUp(valueMm: Decimal, stepMm: Decimal): Decimal {
  return valueMm.div(stepMm).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).mul(stepMm);
}

function formatOutput(mm: Decimal, unit: Unit): string {
  const value = mm.div(UNIT_FACTOR[unit]);
  const fixed = value.toDecimalPlaces(6, Decimal.ROUND_HALF_UP).toFixed(6);
  return trimZeros(fixed);
}

function trimZeros(fixed: string): string {
  if (!fixed.includes(".")) return fixed;
  return fixed.replace(/0+$/, "").replace(/\.$/, "");
}

function buildFormula(parts: {
  inputMm: Decimal;
  nSource: Decimal;
  nTarget: Decimal;
  nominalMm: Decimal;
  outputUnit: Unit;
  nominalExact: string;
  showCompensated: boolean;
  factor: Decimal;
  compensatedMm: Decimal | null;
  compensatedExact: string | null;
}): string {
  const nominalMmText = formatOutput(parts.nominalMm, "mm");
  const lines = [
    `${parts.inputMm.toString()} mm × (${parts.nSource.toString()} / ${parts.nTarget.toString()}) = ${nominalMmText} mm`,
  ];
  if (parts.outputUnit !== "mm") {
    lines.push(`= ${parts.nominalExact} ${parts.outputUnit}`);
  }
  if (parts.showCompensated && parts.compensatedMm && parts.compensatedExact) {
    const compensatedMmText = formatOutput(parts.compensatedMm, "mm");
    lines.push(
      `${nominalMmText} mm / ${parts.factor.toString()} = ${compensatedMmText} mm`,
    );
    if (parts.outputUnit !== "mm") {
      lines.push(`= ${parts.compensatedExact} ${parts.outputUnit}`);
    }
  }
  return lines.join("\n");
}

function isRoundingStep(value: string): value is RoundingStep {
  return (ROUNDING_STEPS as readonly string[]).includes(value);
}

type Parsed = { kind: "empty" } | { kind: "invalid" } | { kind: "value"; value: Decimal };

function parseDecimal(raw: string): Parsed {
  const text = raw.trim();
  if (text === "") return { kind: "empty" };
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) return { kind: "invalid" };
  try {
    const value = new Decimal(text);
    if (!value.isFinite()) return { kind: "invalid" };
    return { kind: "value", value };
  } catch {
    return { kind: "invalid" };
  }
}
