import type { Axis, Direction, Unit } from "../../core/scale";

export type FormState = {
  direction: Direction;
  measurement: string;
  inputUnit: Unit;
  outputUnit: Unit;
  uniform: boolean;
  axis: Axis | null;
  sourceHeight: string;
  sourceWidth: string;
  sourceDepth: string;
  targetHeight: string;
  targetWidth: string;
  targetDepth: string;
  shrinkage: string;
  roundingStep: string;
};

export const STORAGE_KEY = "3d-print-tool.scale-converter.v1";

export function defaultForm(): FormState {
  return {
    direction: "real-to-model",
    measurement: "",
    inputUnit: "m",
    outputUnit: "mm",
    uniform: true,
    axis: null,
    sourceHeight: "64",
    sourceWidth: "64",
    sourceDepth: "64",
    targetHeight: "64",
    targetWidth: "64",
    targetDepth: "64",
    shrinkage: "0",
    roundingStep: "0.01",
  };
}

export function loadForm(): FormState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultForm();
    return sanitize(JSON.parse(raw));
  } catch {
    return defaultForm();
  }
}

export function saveForm(state: FormState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The calculator still runs when storage is unavailable.
  }
}

function sanitize(value: unknown): FormState {
  const fallback = defaultForm();
  if (!value || typeof value !== "object") return fallback;
  const record = value as Record<string, unknown>;
  return {
    direction: isDirection(record.direction) ? record.direction : fallback.direction,
    measurement: stringOr(record.measurement, fallback.measurement),
    inputUnit: isUnit(record.inputUnit) ? record.inputUnit : fallback.inputUnit,
    outputUnit: isUnit(record.outputUnit) ? record.outputUnit : fallback.outputUnit,
    uniform: typeof record.uniform === "boolean" ? record.uniform : fallback.uniform,
    axis: isAxis(record.axis) ? record.axis : null,
    sourceHeight: stringOr(record.sourceHeight, fallback.sourceHeight),
    sourceWidth: stringOr(record.sourceWidth, fallback.sourceWidth),
    sourceDepth: stringOr(record.sourceDepth, fallback.sourceDepth),
    targetHeight: stringOr(record.targetHeight, fallback.targetHeight),
    targetWidth: stringOr(record.targetWidth, fallback.targetWidth),
    targetDepth: stringOr(record.targetDepth, fallback.targetDepth),
    shrinkage: stringOr(record.shrinkage, fallback.shrinkage),
    roundingStep: stringOr(record.roundingStep, fallback.roundingStep),
  };
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function isDirection(value: unknown): value is Direction {
  return value === "real-to-model" || value === "model-to-real" || value === "scale-to-scale";
}

function isUnit(value: unknown): value is Unit {
  return value === "mm" || value === "cm" || value === "m";
}

function isAxis(value: unknown): value is Axis {
  return value === "height" || value === "width" || value === "depth";
}
