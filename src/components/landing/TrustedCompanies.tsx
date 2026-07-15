const COMPANIES = [
  "Kuopio Digital Oy",
  "Nordkap Logistics",
  "Helsinki Brew Co.",
  "Vantaa Robotics",
  "Baltic Freight AB",
  "Lumi Studios",
];

export function TrustedCompanies() {
  return (
    <section className="border-y border-border bg-card/50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <p className="mb-6 text-center text-xs font-medium uppercase tracking-wide text-text-muted">
          Trusted by growing businesses across the Nordics
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {COMPANIES.map((name) => (
            <span
              key={name}
              className="font-display text-lg font-medium text-text-muted opacity-70 transition-opacity hover:opacity-100"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
