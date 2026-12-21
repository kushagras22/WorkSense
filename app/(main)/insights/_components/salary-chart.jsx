import Count from "@/components/count";

const LAKH = 100_000;
const CRORE = 100 * LAKH;
const short = (value) => value.toLocaleString("en-IN", { maximumFractionDigits: 1 });

const money = (value) => {
  if (value >= CRORE) return `₹${short(value / CRORE)} Cr`;
  if (value >= LAKH) return `₹${short(value / LAKH)} L`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};

// One bar per role from lowest to highest pay, with a notch at the median.
// Every value is written out, so the chart also works as a table.
export default function SalaryChart({ ranges }) {
  const rows = ranges
    .filter((range) => range.max > 0)
    .sort((a, b) => b.median - a.median);
  if (!rows.length) return null;
  const top = Math.max(...rows.map((range) => range.max));
  const position = (value) => (value / top) * 100;

  return (
    <section className="mt-4 rounded-xl border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-bold">Estimated yearly pay by role</h2>
      <p className="mt-2 text-muted-foreground">
        Pay in India, lowest to highest, in lakhs (L) of rupees. The notch marks the median.
      </p>
      <ul className="mt-6 space-y-5">
        {rows.map((range) => (
          <li
            key={`${range.role}-${range.location}`}
            title={`${range.role}: ${money(range.min)} to ${money(range.max)}, median ${money(range.median)}`}
            className="group grid gap-x-6 gap-y-2 md:grid-cols-[14rem_1fr_13rem] md:items-center"
          >
            <div>
              <p className="font-semibold">{range.role}</p>
              <p className="text-sm text-muted-foreground">{range.location}</p>
            </div>
            <div className="relative h-4 rounded bg-muted" aria-hidden="true">
              <div
                className="grow-x absolute inset-y-0 rounded bg-primary transition-opacity group-hover:opacity-80"
                style={{
                  left: `${position(range.min)}%`,
                  width: `${position(range.max - range.min)}%`,
                }}
              />
              <div
                className="absolute -inset-y-1 w-1.5 -translate-x-1/2 rounded-full border border-card bg-coral"
                style={{ left: `${position(range.median)}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground md:text-right">
              <span className="text-base font-bold whitespace-nowrap text-foreground">
                <Count text={money(range.median)} />
              </span>{" "}
              <span className="whitespace-nowrap">
                (<Count text={money(range.min)} /> to <Count text={money(range.max)} />)
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
