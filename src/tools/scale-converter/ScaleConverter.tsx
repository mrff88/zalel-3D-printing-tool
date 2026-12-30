import { useEffect, useMemo, useState } from "react";
import { convert, PRESETS, ROUNDING_STEPS, type Axis, type ConvertInput, type ScaleError } from "../../core/scale";
import { loadForm, saveForm, type FormState } from "./storage";

const UNITS = ["m", "cm", "mm"] as const;
const AXES: { id: Axis; label: string }[] = [
  { id: "height", label: "Height" },
  { id: "width", label: "Width" },
  { id: "depth", label: "Depth" },
];

const DIRECTIONS: { id: FormState["direction"]; label: string }[] = [
  { id: "real-to-model", label: "Real to model" },
  { id: "model-to-real", label: "Model to real" },
  { id: "scale-to-scale", label: "Scale to scale" },
];

export function ScaleConverter() {
  const [form, setForm] = useState<FormState>(() => loadForm());

  useEffect(() => {
    saveForm(form);
  }, [form]);

  const result = useMemo(() => convert(toInput(form)), [form]);

  function patch(partial: Partial<FormState>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function setUniform(uniform: boolean) {
    setForm((current) => {
      if (!uniform) return { ...current, uniform };
      const source = current.axis ? pick(current, "source", current.axis) : current.sourceHeight;
      const target = current.axis ? pick(current, "target", current.axis) : current.targetHeight;
      return {
        ...current,
        uniform: true,
        sourceHeight: source,
        sourceWidth: source,
        sourceDepth: source,
        targetHeight: target,
        targetWidth: target,
        targetDepth: target,
      };
    });
  }

  const showSource = form.direction !== "real-to-model";
  const showTarget = form.direction !== "model-to-real";

  return (
    <div className="layout">
      <form
        className="panel"
        onSubmit={(event) => event.preventDefault()}
      >
        <fieldset className="directions">
          <legend>Direction</legend>
          <div className="segmented">
            {DIRECTIONS.map((direction) => (
              <label key={direction.id}>
                <input
                  type="radio"
                  name="direction"
                  value={direction.id}
                  checked={form.direction === direction.id}
                  onChange={() => patch({ direction: direction.id })}
                />
                <span>{direction.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="measure">
          <label>
            Measurement
            <input
              value={form.measurement}
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => patch({ measurement: event.target.value })}
            />
          </label>
          <label>
            Input unit
            <select
              value={form.inputUnit}
              onChange={(event) => patch({ inputUnit: event.target.value as FormState["inputUnit"] })}
            >
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
          <label>
            Output unit
            <select
              value={form.outputUnit}
              onChange={(event) => patch({ outputUnit: event.target.value as FormState["outputUnit"] })}
            >
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={form.uniform}
            onChange={(event) => setUniform(event.target.checked)}
          />
          Same scale on every axis
        </label>

        {!form.uniform && (
          <fieldset className="axes">
            <legend>Axis of this measurement</legend>
            <div className="axis-row">
              {AXES.map((axis) => (
                <label key={axis.id}>
                  <input
                    type="radio"
                    name="axis"
                    value={axis.id}
                    checked={form.axis === axis.id}
                    onChange={() => patch({ axis: axis.id })}
                  />
                  {axis.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {showSource && (
          <ScaleGroup
            title={form.direction === "scale-to-scale" ? "From scale" : "Scale"}
            role="source"
            form={form}
            onChange={patch}
          />
        )}
        {showTarget && (
          <ScaleGroup
            title={form.direction === "scale-to-scale" ? "To scale" : "Scale"}
            role="target"
            form={form}
            onChange={patch}
          />
        )}

        <div className="measure">
          <label>
            Shrinkage %
            <input
              value={form.shrinkage}
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => patch({ shrinkage: event.target.value })}
            />
          </label>
          <label>
            Rounding step
            <select
              value={form.roundingStep}
              onChange={(event) => patch({ roundingStep: event.target.value })}
            >
              {ROUNDING_STEPS.map((step) => (
                <option key={step} value={step}>
                  {step} mm
                </option>
              ))}
            </select>
          </label>
        </div>
        {form.direction === "model-to-real" && (
          <p className="note">This direction treats the measurement as the finished part.</p>
        )}
      </form>

      <Result form={form} result={result} />
    </div>
  );
}

function ScaleGroup({
  title,
  role,
  form,
  onChange,
}: {
  title: string;
  role: "source" | "target";
  form: FormState;
  onChange: (partial: Partial<FormState>) => void;
}) {
  const axes = form.uniform ? (["height"] as const) : (["height", "width", "depth"] as const);
  return (
    <fieldset className="scales">
      <legend>{title}</legend>
      {axes.map((axis) => (
        <ScaleField
          key={`${role}-${axis}`}
          label={form.uniform ? "1/N" : axisLabel(axis)}
          value={pick(form, role, axis)}
          onChange={(value) => onChange(writeScale(form, role, axis, value))}
        />
      ))}
    </fieldset>
  );
}

function ScaleField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [custom, setCustom] = useState(false);
  const preset = custom ? "custom" : matchingPreset(value);
  return (
    <div className="scale-field">
      <label>
        {label}
        <select
          value={preset}
          onChange={(event) => {
            const next = event.target.value;
            if (next === "custom") {
              setCustom(true);
              return;
            }
            setCustom(false);
            onChange(next);
          }}
        >
          {PRESETS.map((item) => (
            <option key={item} value={String(item)}>
              1/{item}
            </option>
          ))}
          <option value="custom">Custom</option>
        </select>
      </label>
      {preset === "custom" && (
        <label>
          Denominator
          <input
            value={value}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      )}
    </div>
  );
}

function Result({
  form,
  result,
}: {
  form: FormState;
  result: ReturnType<typeof convert>;
}) {
  if (!result.ok) {
    if (result.error === "missing-measurement" && form.measurement.trim() === "") {
      return (
        <aside className="result idle" aria-live="polite">
          <p>Enter a measurement to see the converted size.</p>
        </aside>
      );
    }
    return (
      <aside className="result error" aria-live="polite">
        <p role="alert">{messageFor(result.error)}</p>
      </aside>
    );
  }

  const showCompensated = result.compensatedRounded !== null && result.compensatedExact !== null;
  return (
    <aside className="result" aria-live="polite">
      {showCompensated ? (
        <>
          <p className="eyebrow">CAD size</p>
          <p className="hero">
            {result.compensatedRounded} <span>{result.outputUnit}</span>
          </p>
          {result.compensatedExact !== result.compensatedRounded && (
            <p className="exact">Exact {result.compensatedExact} {result.outputUnit}</p>
          )}
          <p className="secondary">
            Finished size {result.nominalRounded} {result.outputUnit}
            {result.nominalExact !== result.nominalRounded && (
              <> · exact {result.nominalExact} {result.outputUnit}</>
            )}
          </p>
        </>
      ) : (
        <>
          <p className="eyebrow">{result.finishedPartNote ? "Real-world size" : "Model size"}</p>
          <p className="hero">
            {result.nominalRounded} <span>{result.outputUnit}</span>
          </p>
          {result.nominalExact !== result.nominalRounded && (
            <p className="exact">Exact {result.nominalExact} {result.outputUnit}</p>
          )}
        </>
      )}
      {result.finishedPartNote && (
        <p className="note">This direction treats the measurement as the finished part.</p>
      )}
      <pre className="formula">{result.formula}</pre>
    </aside>
  );
}

function messageFor(error: ScaleError): string {
  switch (error) {
    case "missing-measurement":
    case "invalid-measurement":
      return "Enter a measurement of zero or greater.";
    case "invalid-denominator":
      return "Enter a scale greater than zero.";
    case "invalid-shrinkage":
      return "Enter shrinkage from 0 up to, but not including, 100.";
    case "missing-axis":
      return "Choose height, width, or depth. These scales differ by axis.";
    case "invalid-step":
      return "Choose a rounding step of 0.01 mm, 0.1 mm, 0.5 mm, or 1 mm.";
  }
}

function matchingPreset(value: string): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "custom";
  const match = PRESETS.find((preset) => preset === numeric);
  return match === undefined ? "custom" : String(match);
}

function axisLabel(axis: Axis): string {
  if (axis === "height") return "Height 1/N";
  if (axis === "width") return "Width 1/N";
  return "Depth 1/N";
}

function pick(form: FormState, role: "source" | "target", axis: Axis): string {
  if (role === "source") {
    if (axis === "height") return form.sourceHeight;
    if (axis === "width") return form.sourceWidth;
    return form.sourceDepth;
  }
  if (axis === "height") return form.targetHeight;
  if (axis === "width") return form.targetWidth;
  return form.targetDepth;
}

function writeScale(
  form: FormState,
  role: "source" | "target",
  axis: Axis,
  value: string,
): Partial<FormState> {
  if (form.uniform) {
    return role === "source"
      ? { sourceHeight: value, sourceWidth: value, sourceDepth: value }
      : { targetHeight: value, targetWidth: value, targetDepth: value };
  }
  const key: keyof FormState =
    role === "source"
      ? axis === "height"
        ? "sourceHeight"
        : axis === "width"
          ? "sourceWidth"
          : "sourceDepth"
      : axis === "height"
        ? "targetHeight"
        : axis === "width"
          ? "targetWidth"
          : "targetDepth";
  return { [key]: value };
}

function toInput(form: FormState): ConvertInput {
  return {
    direction: form.direction,
    measurement: form.measurement,
    inputUnit: form.inputUnit,
    outputUnit: form.outputUnit,
    uniform: form.uniform,
    axis: form.axis,
    source: {
      height: form.sourceHeight,
      width: form.sourceWidth,
      depth: form.sourceDepth,
    },
    target: {
      height: form.targetHeight,
      width: form.targetWidth,
      depth: form.targetDepth,
    },
    shrinkage: form.shrinkage,
    roundingStep: form.roundingStep,
  };
}
