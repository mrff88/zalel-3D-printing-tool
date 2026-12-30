import { useEffect, useMemo, useState } from "react";
import {
  calculatePrice,
  PRICING_ROUNDING_STEPS,
  type PricingError,
} from "../../core/pricing";
import {
  loadPricingForm,
  savePricingForm,
  type CurrencyCode,
  type PricingFormState,
} from "./storage";

const CURRENCIES: Array<{ code: CurrencyCode; label: string; symbol: string }> = [
  { code: "PEN", label: "PEN (S/)", symbol: "S/ " },
  { code: "USD", label: "USD ($)", symbol: "$" },
];

export function PrintPricing() {
  const [form, setForm] = useState<PricingFormState>(() => loadPricingForm());

  useEffect(() => {
    savePricingForm(form);
  }, [form]);

  const result = useMemo(() => calculatePrice(form), [form]);

  function patch(partial: Partial<PricingFormState>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  const currencyInfo =
    CURRENCIES.find((c) => c.code === form.currency) ?? CURRENCIES[0];
  const currency = currencyInfo.symbol;
  const currencyCode = currencyInfo.code;

  return (
    <div className="layout">
      <form className="panel" onSubmit={(event) => event.preventDefault()}>
        <fieldset className="section-block">
          <legend>Job details</legend>
          <div className="grid-2">
            <NumberField
              label="Resin volume (mL)"
              value={form.resinMl}
              placeholder="e.g. 85"
              onChange={(resinMl) => patch({ resinMl })}
            />
            <NumberField
              label="Print time (hours)"
              value={form.printHours}
              placeholder="e.g. 4.5"
              onChange={(printHours) => patch({ printHours })}
            />
            <NumberField
              label="Post-processing labor (min)"
              value={form.laborMinutes}
              onChange={(laborMinutes) => patch({ laborMinutes })}
            />
            <NumberField
              label="Parts in job"
              value={form.partsInJob}
              onChange={(partsInJob) => patch({ partsInJob })}
            />
          </div>
        </fieldset>

        <fieldset className="section-block">
          <legend>Pricing</legend>
          <div className="grid-3">
            <label>
              Currency
              <select
                value={form.currency}
                onChange={(event) =>
                  patch({ currency: event.target.value as CurrencyCode })
                }
              >
                {CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <NumberField
              label="Markup %"
              value={form.markupPct}
              onChange={(markupPct) => patch({ markupPct })}
            />
            <label>
              Rounding step
              <select
                value={form.roundingStep}
                onChange={(event) => patch({ roundingStep: event.target.value })}
              >
                {PRICING_ROUNDING_STEPS.map((step) => (
                  <option key={step} value={step}>
                    {currency}
                    {step}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <details className="rates-drawer" open>
          <summary>Rates, machine &amp; consumables</summary>
          <div className="drawer-body">
            <div className="grid-2">
              <NumberField
                label={`Resin price (${currencyCode}/L)`}
                value={form.resinPricePerLiter}
                onChange={(resinPricePerLiter) => patch({ resinPricePerLiter })}
              />
              <NumberField
                label="Failure / waste buffer (%)"
                value={form.failurePct}
                onChange={(failurePct) => patch({ failurePct })}
              />
              <NumberField
                label="Printer power (Watts)"
                value={form.printerWatts}
                onChange={(printerWatts) => patch({ printerWatts })}
              />
              <NumberField
                label={`Electricity rate (${currencyCode}/kWh)`}
                value={form.electricityRateKwh}
                onChange={(electricityRateKwh) => patch({ electricityRateKwh })}
              />
              <NumberField
                label={`Printer cost (${currencyCode})`}
                value={form.printerPrice}
                onChange={(printerPrice) => patch({ printerPrice })}
              />
              <NumberField
                label="Printer lifespan (hours)"
                value={form.printerLifespanHours}
                onChange={(printerLifespanHours) => patch({ printerLifespanHours })}
              />
              <NumberField
                label={`LCD screen cost (${currencyCode})`}
                value={form.lcdCost}
                onChange={(lcdCost) => patch({ lcdCost })}
              />
              <NumberField
                label="LCD lifespan (hours)"
                value={form.lcdLifespanHours}
                onChange={(lcdLifespanHours) => patch({ lcdLifespanHours })}
              />
              <NumberField
                label={`FEP sheet cost (${currencyCode})`}
                value={form.fepCost}
                onChange={(fepCost) => patch({ fepCost })}
              />
              <NumberField
                label="Prints per FEP sheet"
                value={form.printsPerFep}
                onChange={(printsPerFep) => patch({ printsPerFep })}
              />
              <NumberField
                label={`IPA price (${currencyCode}/L)`}
                value={form.ipaPricePerLiter}
                onChange={(ipaPricePerLiter) => patch({ ipaPricePerLiter })}
              />
              <NumberField
                label="IPA used per print (mL)"
                value={form.ipaMlPerPrint}
                onChange={(ipaMlPerPrint) => patch({ ipaMlPerPrint })}
              />
              <NumberField
                label={`Gloves & misc (${currencyCode}/print)`}
                value={form.glovesMiscPerPrint}
                onChange={(glovesMiscPerPrint) => patch({ glovesMiscPerPrint })}
              />
              <NumberField
                label={`Labor rate (${currencyCode}/hour)`}
                value={form.laborHourlyRate}
                onChange={(laborHourlyRate) => patch({ laborHourlyRate })}
              />
            </div>
          </div>
        </details>
      </form>

      <PricingResultPanel form={form} currency={currency} result={result} />
    </div>
  );
}

function NumberField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      {label}
      <input
        value={value}
        placeholder={placeholder}
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function PricingResultPanel({
  form,
  currency,
  result,
}: {
  form: PricingFormState;
  currency: string;
  result: ReturnType<typeof calculatePrice>;
}) {
  if (!result.ok) {
    const isIdle =
      result.error === "missing-input" &&
      (form.resinMl.trim() === "" || form.printHours.trim() === "");
    if (isIdle) {
      return (
        <aside className="result idle" aria-live="polite">
          <p>Enter resin volume and print time to calculate the selling price.</p>
        </aside>
      );
    }
    return (
      <aside className="result error" aria-live="polite">
        <p role="alert">{messageFor(result.error)}</p>
      </aside>
    );
  }

  const { breakdown } = result;
  const rows: Array<[string, string]> = [
    ["Resin", breakdown.resin],
    ["Electricity", breakdown.electricity],
    ["Machine depreciation", breakdown.depreciation],
    ["LCD wear", breakdown.lcdWear],
    ["FEP wear", breakdown.fepWear],
    ["Failure buffer", breakdown.failureBuffer],
    ["IPA & consumables", breakdown.consumables],
    ["Labor", breakdown.labor],
  ];

  return (
    <aside className="result" aria-live="polite">
      <p className="eyebrow">
        {result.partsInJob > 1 ? "Total job price" : "Selling price"}
      </p>
      <p className="hero">
        <span>{currency}</span>
        {result.sellingPriceRounded}
      </p>
      {result.sellingPriceExact !== result.sellingPriceRounded && (
        <p className="exact">
          Exact {currency}
          {result.sellingPriceExact}
        </p>
      )}

      {result.partsInJob > 1 && result.perPartRounded && result.perPartExact && (
        <p className="secondary">
          Per part ({result.partsInJob}):{" "}
          <strong>
            {currency}
            {result.perPartRounded}
          </strong>
          {result.perPartExact !== result.perPartRounded && (
            <>
              {" "}
              · exact {currency}
              {result.perPartExact}
            </>
          )}
        </p>
      )}

      <p className="secondary">
        Total cost {currency}
        {breakdown.totalCost} · Profit {currency}
        {result.profitRounded}
      </p>

      <dl className="breakdown">
        {rows.map(([label, amount]) => (
          <div key={label} className="breakdown-row">
            <dt>{label}</dt>
            <dd>
              {currency}
              {amount}
            </dd>
          </div>
        ))}
        <div className="breakdown-row breakdown-total">
          <dt>Total cost</dt>
          <dd>
            {currency}
            {breakdown.totalCost}
          </dd>
        </div>
      </dl>
    </aside>
  );
}

function messageFor(error: PricingError): string {
  switch (error) {
    case "missing-input":
      return "Fill in all required fields.";
    case "invalid-number":
      return "Enter valid numbers in all fields.";
    case "negative-number":
      return "Values cannot be negative.";
    case "invalid-parts":
      return "Parts in job must be a whole number of 1 or more.";
    case "invalid-failure":
      return "Failure buffer must be from 0 up to, but not including, 100%.";
    case "invalid-lifespan":
      return "Lifespan and prints per FEP sheet must be greater than zero when a cost is set.";
    case "invalid-step":
      return "Choose a valid rounding step.";
  }
}
