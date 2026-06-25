import { useMemo, useState } from "react";

type Target = "rpm" | "speed" | "diameter" | "draft";

type FieldKey = "rpm" | "speed" | "diameter" | "draft";

type Field = {
  key: FieldKey;
  label: string;
  unit: string;
  helper: string;
};

type TargetConfig = {
  key: Target;
  title: string;
  shortLabel: string;
  resultUnit: string;
  questionLabel: string;
  formula: string;
  rearrangedFormula: string;
  required: FieldKey[];
};

const fields: Record<FieldKey, Field> = {
  rpm: {
    key: "rpm",
    label: "Doffer RPM",
    unit: "rpm",
    helper: "Rotations per minute of the doffer",
  },
  speed: {
    key: "speed",
    label: "Delivery Speed",
    unit: "m/min",
    helper: "Material delivery speed in meters per minute",
  },
  diameter: {
    key: "diameter",
    label: "Doffer Diameter",
    unit: "inches",
    helper: "Diameter of the doffer in inches",
  },
  draft: {
    key: "draft",
    label: "Tension Draft",
    unit: "ratio",
    helper: "Draft factor used in the process",
  },
};

const targetOptions: TargetConfig[] = [
  {
    key: "rpm",
    title: "Find Doffer RPM",
    shortLabel: "Doffer RPM",
    resultUnit: "rpm",
    questionLabel: "I want to calculate Doffer RPM",
    formula: "Doffer RPM = (Delivery Speed x 39.37) / (pi x Doffer Diameter x Tension Draft)",
    rearrangedFormula: "RPM = (Speed x 39.37) / (pi x Diameter x Draft)",
    required: ["speed", "diameter", "draft"],
  },
  {
    key: "speed",
    title: "Find Delivery Speed",
    shortLabel: "Delivery Speed",
    resultUnit: "m/min",
    questionLabel: "I want to calculate Delivery Speed",
    formula: "Delivery Speed = (Doffer RPM x pi x Doffer Diameter x Tension Draft) / 39.37",
    rearrangedFormula: "Speed = (RPM x pi x Diameter x Draft) / 39.37",
    required: ["rpm", "diameter", "draft"],
  },
  {
    key: "diameter",
    title: "Find Doffer Diameter",
    shortLabel: "Doffer Diameter",
    resultUnit: "inches",
    questionLabel: "I want to calculate Doffer Diameter",
    formula: "Doffer Diameter = (Delivery Speed x 39.37) / (pi x Doffer RPM x Tension Draft)",
    rearrangedFormula: "Diameter = (Speed x 39.37) / (pi x RPM x Draft)",
    required: ["speed", "rpm", "draft"],
  },
  {
    key: "draft",
    title: "Find Tension Draft",
    shortLabel: "Tension Draft",
    resultUnit: "ratio",
    questionLabel: "I want to calculate Tension Draft",
    formula: "Tension Draft = (Delivery Speed x 39.37) / (pi x Doffer Diameter x Doffer RPM)",
    rearrangedFormula: "Draft = (Speed x 39.37) / (pi x Diameter x RPM)",
    required: ["speed", "diameter", "rpm"],
  },
];

const initialValues: Record<FieldKey, string> = {
  rpm: "",
  speed: "",
  diameter: "",
  draft: "",
};

function getNumericValue(value: string) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : NaN;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 4,
    minimumFractionDigits: value < 10 ? 2 : 0,
  }).format(value);
}

export default function App() {
  const [target, setTarget] = useState<Target>("rpm");
  const [values, setValues] = useState<Record<FieldKey, string>>(initialValues);

  const activeTarget = targetOptions.find((option) => option.key === target) ?? targetOptions[0];

  const calculation = useMemo(() => {
    const requiredValues = activeTarget.required.map((key) => ({
      key,
      value: getNumericValue(values[key]),
    }));

    const emptyFields = activeTarget.required.filter((key) => values[key].trim() === "");
    const invalidFields = requiredValues.filter(({ value }) => Number.isNaN(value) || value <= 0);

    if (emptyFields.length > 0) {
      return { result: null as number | null, message: "Enter the given values to calculate the answer." };
    }

    if (invalidFields.length > 0) {
      return { result: null as number | null, message: "All given values must be positive numbers." };
    }

    const rpm = getNumericValue(values.rpm);
    const speed = getNumericValue(values.speed);
    const diameter = getNumericValue(values.diameter);
    const draft = getNumericValue(values.draft);

    const resultMap: Record<Target, number> = {
      rpm: (speed * 39.37) / (Math.PI * diameter * draft),
      speed: (rpm * Math.PI * diameter * draft) / 39.37,
      diameter: (speed * 39.37) / (Math.PI * rpm * draft),
      draft: (speed * 39.37) / (Math.PI * diameter * rpm),
    };

    return { result: resultMap[target], message: "Calculated from the automatically rearranged formula." };
  }, [activeTarget.required, target, values]);

  const requiredFields = activeTarget.required.map((key) => fields[key]);

  const handleTargetChange = (nextTarget: Target) => {
    setTarget(nextTarget);
    setValues(initialValues);
  };

  const handleReset = () => setValues(initialValues);

  return (
    <main className="min-h-screen bg-[#f5f2ec] text-slate-950">
      <section className="relative isolate flex min-h-screen items-center overflow-hidden px-5 py-8 sm:px-8 lg:px-12">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,rgba(15,23,42,0.96)_0%,rgba(30,41,59,0.92)_42%,rgba(245,242,236,0.98)_42.2%,rgba(245,242,236,1)_100%)]" />
        <div className="absolute right-0 top-0 -z-10 h-full w-1/2 bg-[radial-gradient(circle_at_70%_24%,rgba(180,134,75,0.22),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.44),transparent)]" />

        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
          <div className="animate-[fadeIn_650ms_ease-out_both] text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.34em] text-amber-200">Textile Office Calculator</p>
            <h1 className="mt-6 max-w-xl text-5xl font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
              Doffer Formula Desk
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-200">
              Choose the unknown value, enter the given numerical values, and the app rearranges the formula before calculating the answer.
            </p>
            <div className="mt-10 h-px w-48 bg-gradient-to-r from-amber-300 to-transparent" />
            <p className="mt-5 max-w-md text-sm leading-6 text-slate-300">
              Base formula: Doffer RPM = (Delivery Speed x 39.37) / (pi x Doffer Diameter x Tension Draft)
            </p>
          </div>

          <div className="animate-[riseIn_700ms_120ms_ease-out_both] rounded-[2rem] border border-stone-300/70 bg-[#fffdf8] p-4 shadow-2xl shadow-slate-950/20 sm:p-6 lg:p-8">
            <div className="border-b border-stone-200 pb-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-500">Step 1</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Which value do you want to find?</h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-fit border-b border-slate-900 pb-1 text-sm font-semibold text-slate-900 transition hover:text-amber-700"
                >
                  Clear inputs
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {targetOptions.map((option) => {
                  const isSelected = option.key === target;
                  return (
                    <label
                      key={option.key}
                      className={`group cursor-pointer rounded-xl border px-4 py-4 transition duration-200 ${
                        isSelected
                          ? "border-slate-950 bg-slate-950 text-white shadow-lg shadow-slate-950/10"
                          : "border-stone-200 bg-white text-slate-700 hover:border-amber-500 hover:bg-amber-50/60"
                      }`}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="target"
                        value={option.key}
                        checked={isSelected}
                        onChange={() => handleTargetChange(option.key)}
                      />
                      <span className="flex items-center justify-between gap-4 text-sm font-semibold">
                        {option.questionLabel}
                        <span
                          className={`h-3 w-3 rounded-full border ${
                            isSelected ? "border-amber-300 bg-amber-300" : "border-slate-300 group-hover:border-amber-500"
                          }`}
                        />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-8 pt-6 lg:grid-cols-[1fr_0.9fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-500">Step 2</p>
                <h3 className="mt-2 text-xl font-semibold text-slate-950">Enter the given values</h3>
                <div className="mt-5 space-y-4">
                  {requiredFields.map((field, index) => (
                    <label
                      key={`${target}-${field.key}`}
                      className="block animate-[fieldIn_360ms_ease-out_both]"
                      style={{ animationDelay: `${index * 70}ms` }}
                    >
                      <span className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-800">
                        {field.label}
                        <span className="font-normal text-slate-500">{field.unit}</span>
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        value={values[field.key]}
                        onChange={(event) =>
                          setValues((currentValues) => ({
                            ...currentValues,
                            [field.key]: event.target.value,
                          }))
                        }
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                        className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base font-medium text-slate-950 outline-none transition focus:border-slate-950 focus:ring-4 focus:ring-amber-200/70"
                      />
                      <span className="mt-1 block text-xs text-slate-500">{field.helper}</span>
                    </label>
                  ))}
                </div>
              </div>

              <aside className="rounded-2xl bg-slate-950 p-5 text-white shadow-xl shadow-slate-950/20">
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-200">Auto arranged</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">{activeTarget.title}</h3>
                <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4 font-mono text-sm leading-6 text-slate-100">
                  {activeTarget.rearrangedFormula}
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-300">{activeTarget.formula}</p>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <p className="text-sm font-semibold text-slate-300">Result</p>
                  <div className="mt-2 min-h-20">
                    {calculation.result === null ? (
                      <p className="text-base leading-7 text-slate-300">{calculation.message}</p>
                    ) : (
                      <div className="animate-[resultPop_420ms_ease-out_both]">
                        <p className="text-4xl font-semibold tracking-tight text-amber-200">
                          {formatNumber(calculation.result)}
                        </p>
                        <p className="mt-1 text-sm font-medium uppercase tracking-[0.18em] text-slate-300">
                          {activeTarget.resultUnit}
                        </p>
                      </div>
                    )}
                  </div>
                  <p className="mt-4 text-xs leading-5 text-slate-400">{calculation.message}</p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}