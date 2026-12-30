import type { PricingInput } from "../../core/pricing";

export type CurrencyCode = "PEN" | "USD";

export type PricingFormState = PricingInput & {
  currency: CurrencyCode;
};

export const PRICING_STORAGE_KEY = "3d-print-tool.print-pricing.v1";

export function defaultPricingForm(): PricingFormState {
  return {
    currency: "PEN",
    resinMl: "",
    printHours: "",
    laborMinutes: "0",
    partsInJob: "1",
    resinPricePerLiter: "0",
    printerWatts: "0",
    electricityRateKwh: "0",
    printerPrice: "0",
    printerLifespanHours: "2000",
    lcdCost: "0",
    lcdLifespanHours: "2000",
    fepCost: "0",
    printsPerFep: "50",
    ipaPricePerLiter: "0",
    ipaMlPerPrint: "0",
    glovesMiscPerPrint: "0",
    laborHourlyRate: "0",
    failurePct: "0",
    markupPct: "100",
    roundingStep: "0.01",
  };
}

export function loadPricingForm(): PricingFormState {
  try {
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (!raw) return defaultPricingForm();
    return sanitize(JSON.parse(raw));
  } catch {
    return defaultPricingForm();
  }
}

export function savePricingForm(state: PricingFormState): void {
  try {
    localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The calculator still runs when storage is unavailable.
  }
}

function sanitize(value: unknown): PricingFormState {
  const fallback = defaultPricingForm();
  if (!value || typeof value !== "object") return fallback;
  const record = value as Record<string, unknown>;
  return {
    currency: isCurrency(record.currency) ? record.currency : fallback.currency,
    resinMl: stringOr(record.resinMl, fallback.resinMl),
    printHours: stringOr(record.printHours, fallback.printHours),
    laborMinutes: stringOr(record.laborMinutes, fallback.laborMinutes),
    partsInJob: stringOr(record.partsInJob, fallback.partsInJob),
    resinPricePerLiter: stringOr(record.resinPricePerLiter, fallback.resinPricePerLiter),
    printerWatts: stringOr(record.printerWatts, fallback.printerWatts),
    electricityRateKwh: stringOr(record.electricityRateKwh, fallback.electricityRateKwh),
    printerPrice: stringOr(record.printerPrice, fallback.printerPrice),
    printerLifespanHours: stringOr(
      record.printerLifespanHours,
      fallback.printerLifespanHours,
    ),
    lcdCost: stringOr(record.lcdCost, fallback.lcdCost),
    lcdLifespanHours: stringOr(record.lcdLifespanHours, fallback.lcdLifespanHours),
    fepCost: stringOr(record.fepCost, fallback.fepCost),
    printsPerFep: stringOr(record.printsPerFep, fallback.printsPerFep),
    ipaPricePerLiter: stringOr(record.ipaPricePerLiter, fallback.ipaPricePerLiter),
    ipaMlPerPrint: stringOr(record.ipaMlPerPrint, fallback.ipaMlPerPrint),
    glovesMiscPerPrint: stringOr(record.glovesMiscPerPrint, fallback.glovesMiscPerPrint),
    laborHourlyRate: stringOr(record.laborHourlyRate, fallback.laborHourlyRate),
    failurePct: stringOr(record.failurePct, fallback.failurePct),
    markupPct: stringOr(record.markupPct, fallback.markupPct),
    roundingStep: stringOr(record.roundingStep, fallback.roundingStep),
  };
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function isCurrency(value: unknown): value is CurrencyCode {
  return value === "PEN" || value === "USD";
}
