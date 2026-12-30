import { ScaleConverter } from "./tools/scale-converter/ScaleConverter";

export function App() {
  return (
    <>
      <header className="masthead">
        <p className="brand">3D Print Tool</p>
        <h1>Scale converter</h1>
        <p className="lede">
          One metric measurement, an exact 1/N scale, and the size to model. Shrinkage grows the
          CAD size so the finished part lands on the scale.
        </p>
      </header>
      <main>
        <ScaleConverter />
      </main>
    </>
  );
}
