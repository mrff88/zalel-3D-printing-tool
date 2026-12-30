import { useEffect, useState } from "react";
import { PrintPricing } from "./tools/print-pricing/PrintPricing";
import { ScaleConverter } from "./tools/scale-converter/ScaleConverter";

type ToolId = "scale-converter" | "print-pricing";

const TAB_STORAGE_KEY = "3d-print-tool.active-tab.v1";

const TOOLS: Array<{
  id: ToolId;
  label: string;
  title: string;
  lede: string;
}> = [
  {
    id: "scale-converter",
    label: "Scale converter",
    title: "Scale converter",
    lede: "One metric measurement, an exact 1/N scale, and the size to model. Shrinkage grows the CAD size so the finished part lands on the scale.",
  },
  {
    id: "print-pricing",
    label: "Print pricing",
    title: "Print pricing",
    lede: "Resin, electricity, machine and film wear, failure buffer, consumables, labor, and markup — itemized into a selling price.",
  },
];

function loadActiveTab(): ToolId {
  try {
    const saved = localStorage.getItem(TAB_STORAGE_KEY);
    if (saved === "print-pricing" || saved === "scale-converter") return saved;
  } catch {
    // Ignore storage errors.
  }
  return "scale-converter";
}

export function App() {
  const [activeTool, setActiveTool] = useState<ToolId>(() => loadActiveTab());

  useEffect(() => {
    try {
      localStorage.setItem(TAB_STORAGE_KEY, activeTool);
    } catch {
      // Ignore storage errors.
    }
  }, [activeTool]);

  const current = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];

  return (
    <>
      <header className="masthead">
        <p className="brand">3D Print Tool</p>
        <nav className="tool-tabs" aria-label="Tools">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={tool.id === activeTool ? "tool-tab active" : "tool-tab"}
              aria-current={tool.id === activeTool ? "page" : undefined}
              onClick={() => setActiveTool(tool.id)}
            >
              {tool.label}
            </button>
          ))}
        </nav>
        <h1>{current.title}</h1>
        <p className="lede">{current.lede}</p>
      </header>
      <main>
        {activeTool === "scale-converter" ? <ScaleConverter /> : <PrintPricing />}
      </main>
    </>
  );
}
