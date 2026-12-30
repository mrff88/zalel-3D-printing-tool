import Decimal from "decimal.js";

/**
 * Calculation spec: docs/domain/pricing-math.md
 * print_subtotal = resin + electricity + depreciation + lcd_wear + fep_wear
 * total_cost = print_subtotal * (1 + failure_pct/100) + ipa + gloves_misc + labor
 * selling_price = total_cost * (1 + markup_pct/100)
 */

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export const PRICING_ROUNDING_STEPS = ["0.01", "0.50", "1.00"] as const;
export type PricingRoundingStep = (typeof PRICING_ROUNDING_STEPS)[number];

export type PricingInput = {
  resinMl: string;
  printHours: string;
  laborMinutes: string;
  partsInJob: string;

  resinPricePerLiter: string;
  printerWatts: string;
  electricityRateKwh: string;
  printerPrice: string;
  printerLifespanHours: string;
  lcdCost: string;
  lcdLifespanHours: string;
  fepCost: string;
  printsPerFep: string;
  ipaPricePerLiter: string;
  ipaMlPerPrint: string;
  glovesMiscPerPrint: string;
  laborHourlyRate: string;
  failurePct: string;

  markupPct: string;
  roundingStep: string;
};

export type PricingError =
  | "missing-input"
  | "invalid-number"
  | "negative-number"
  | "invalid-parts"
  | "invalid-failure"
  | "invalid-lifespan"
  | "invalid-step";

export type PricingBreakdown = {
  resin: string;
  electricity: string;
  depreciation: string;
  lcdWear: string;
  fepWear: string;
  printSubtotal: string;
  failureBuffer: string;
  ipa: string;
  glovesMisc: string;
  consumables: string;
  labor: string;
  totalCost: string;
};

export type PricingSuccess = {
  ok: true;
  breakdown: PricingBreakdown;
  sellingPriceExact: string;
  sellingPriceRounded: string;
  profitRounded: string;
  partsInJob: number;
  perPartExact: string | null;
  perPartRounded: string | null;
};

export type PricingResult = PricingSuccess | { ok: false; error: PricingError };

export function calculatePrice(input: PricingInput): PricingResult {
  if (!isRoundingStep(input.roundingStep)) {
    return { ok: false, error: "invalid-step" };
  }

  const resinMl = parseNonNegative(input.resinMl);
  if (!resinMl.ok) return resinMl;
  const printHours = parseNonNegative(input.printHours);
  if (!printHours.ok) return printHours;
  const laborMinutes = parseNonNegative(input.laborMinutes);
  if (!laborMinutes.ok) return laborMinutes;

  const partsParsed = parseDecimal(input.partsInJob);
  if (partsParsed.kind === "empty") return { ok: false, error: "missing-input" };
  if (
    partsParsed.kind === "invalid" ||
    !partsParsed.value.isInteger() ||
    partsParsed.value.lt(1)
  ) {
    return { ok: false, error: "invalid-parts" };
  }
  const partsInJob = partsParsed.value.toNumber();

  const resinPricePerLiter = parseNonNegative(input.resinPricePerLiter);
  if (!resinPricePerLiter.ok) return resinPricePerLiter;
  const printerWatts = parseNonNegative(input.printerWatts);
  if (!printerWatts.ok) return printerWatts;
  const electricityRateKwh = parseNonNegative(input.electricityRateKwh);
  if (!electricityRateKwh.ok) return electricityRateKwh;
  const printerPrice = parseNonNegative(input.printerPrice);
  if (!printerPrice.ok) return printerPrice;
  const printerLifespanHours = parseNonNegative(input.printerLifespanHours);
  if (!printerLifespanHours.ok) return printerLifespanHours;
  const lcdCost = parseNonNegative(input.lcdCost);
  if (!lcdCost.ok) return lcdCost;
  const lcdLifespanHours = parseNonNegative(input.lcdLifespanHours);
  if (!lcdLifespanHours.ok) return lcdLifespanHours;
  const fepCost = parseNonNegative(input.fepCost);
  if (!fepCost.ok) return fepCost;
  const printsPerFep = parseNonNegative(input.printsPerFep);
  if (!printsPerFep.ok) return printsPerFep;
  const ipaPricePerLiter = parseNonNegative(input.ipaPricePerLiter);
  if (!ipaPricePerLiter.ok) return ipaPricePerLiter;
  const ipaMlPerPrint = parseNonNegative(input.ipaMlPerPrint);
  if (!ipaMlPerPrint.ok) return ipaMlPerPrint;
  const glovesMiscPerPrint = parseNonNegative(input.glovesMiscPerPrint);
  if (!glovesMiscPerPrint.ok) return glovesMiscPerPrint;
  const laborHourlyRate = parseNonNegative(input.laborHourlyRate);
  if (!laborHourlyRate.ok) return laborHourlyRate;
  const markupPct = parseNonNegative(input.markupPct);
  if (!markupPct.ok) return markupPct;

  const failureParsed = parseDecimal(input.failurePct);
  if (failureParsed.kind === "empty") return { ok: false, error: "missing-input" };
  if (failureParsed.kind === "invalid") return { ok: false, error: "invalid-number" };
  if (failureParsed.value.isNeg() || failureParsed.value.gte(100)) {
    return { ok: false, error: "invalid-failure" };
  }

  if (printerPrice.value.gt(0) && printerLifespanHours.value.lte(0)) {
    return { ok: false, error: "invalid-lifespan" };
  }
  if (lcdCost.value.gt(0) && lcdLifespanHours.value.lte(0)) {
    return { ok: false, error: "invalid-lifespan" };
  }
  if (fepCost.value.gt(0) && printsPerFep.value.lte(0)) {
    return { ok: false, error: "invalid-lifespan" };
  }

  const resinCost = resinMl.value.div(1000).mul(resinPricePerLiter.value);
  const electricityCost = printerWatts.value
    .div(1000)
    .mul(printHours.value)
    .mul(electricityRateKwh.value);
  const depreciationCost = printerPrice.value.gt(0)
    ? printerPrice.value.div(printerLifespanHours.value).mul(printHours.value)
    : new Decimal(0);
  const lcdWearCost = lcdCost.value.gt(0)
    ? lcdCost.value.div(lcdLifespanHours.value).mul(printHours.value)
    : new Decimal(0);
  const fepWearCost = fepCost.value.gt(0)
    ? fepCost.value.div(printsPerFep.value)
    : new Decimal(0);

  const printSubtotal = resinCost
    .plus(electricityCost)
    .plus(depreciationCost)
    .plus(lcdWearCost)
    .plus(fepWearCost);

  const failureBuffer = printSubtotal.mul(failureParsed.value.div(100));

  const ipaCost = ipaMlPerPrint.value.div(1000).mul(ipaPricePerLiter.value);
  const consumablesCost = ipaCost.plus(glovesMiscPerPrint.value);
  const laborCost = laborMinutes.value.div(60).mul(laborHourlyRate.value);

  const totalCost = printSubtotal
    .plus(failureBuffer)
    .plus(consumablesCost)
    .plus(laborCost);

  const sellingPriceExact = totalCost.mul(new Decimal(1).plus(markupPct.value.div(100)));
  const step = new Decimal(input.roundingStep);
  const sellingPriceRounded = roundHalfUp(sellingPriceExact, step);
  const profitRounded = sellingPriceRounded.minus(totalCost);

  const perPartExact = partsInJob > 1 ? sellingPriceExact.div(partsInJob) : null;
  const perPartRounded = perPartExact ? roundHalfUp(perPartExact, step) : null;

  return {
    ok: true,
    breakdown: {
      resin: formatMoney(resinCost),
      electricity: formatMoney(electricityCost),
      depreciation: formatMoney(depreciationCost),
      lcdWear: formatMoney(lcdWearCost),
      fepWear: formatMoney(fepWearCost),
      printSubtotal: formatMoney(printSubtotal),
      failureBuffer: formatMoney(failureBuffer),
      ipa: formatMoney(ipaCost),
      glovesMisc: formatMoney(glovesMiscPerPrint.value),
      consumables: formatMoney(consumablesCost),
      labor: formatMoney(laborCost),
      totalCost: formatMoney(totalCost),
    },
    sellingPriceExact: formatMoney(sellingPriceExact),
    sellingPriceRounded: formatMoney(sellingPriceRounded),
    profitRounded: formatMoney(profitRounded),
    partsInJob,
    perPartExact: perPartExact ? formatMoney(perPartExact) : null,
    perPartRounded: perPartRounded ? formatMoney(perPartRounded) : null,
  };
}

function roundHalfUp(value: Decimal, step: Decimal): Decimal {
  return value.div(step).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).mul(step);
}

function formatMoney(value: Decimal): string {
  return value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2);
}

function isRoundingStep(value: string): value is PricingRoundingStep {
  return (PRICING_ROUNDING_STEPS as readonly string[]).includes(value);
}

type NonNegativeResult =
  | { ok: true; value: Decimal }
  | { ok: false; error: PricingError };

function parseNonNegative(raw: string): NonNegativeResult {
  const parsed = parseDecimal(raw);
  if (parsed.kind === "empty") return { ok: false, error: "missing-input" };
  if (parsed.kind === "invalid") return { ok: false, error: "invalid-number" };
  if (parsed.value.isNeg()) return { ok: false, error: "negative-number" };
  return { ok: true, value: parsed.value };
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
