const DOMAINS = [
  { n: '1', label: 'Vitals' },
  { n: '2', label: 'Hematology' },
  { n: '3', label: 'Metabolic' },
  { n: '4', label: 'Hepatic/Renal' },
  { n: '5', label: 'Endocrine/Lipid' },
  { n: '6', label: 'Inflammation' },
  { n: '7', label: 'Imaging' },
];

/**
 * Renders the 7 clinical domains as a horizontal status strip. Domains listed
 * in `flagged` (array of domain number strings, e.g. ["2", "6"]) light up in
 * amber; the rest sit quiet in a neutral outline. This is the app's one
 * recurring signature element — it gives an at-a-glance read of which
 * physiological systems need a closer look, every time a case appears.
 */
export default function DomainStatusRow({ flagged = [] }) {
  const flaggedSet = new Set(flagged.map(String));

  return (
    <div className="flex flex-wrap gap-2">
      {DOMAINS.map((d) => {
        const isFlagged = flaggedSet.has(d.n);
        return (
          <div
            key={d.n}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              isFlagged
                ? 'border-flag/40 bg-flag/10 text-flag'
                : 'border-line bg-transparent text-muted'
            }`}
            title={isFlagged ? `${d.label} — flagged for review` : `${d.label} — no flags`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isFlagged ? 'bg-flag' : 'bg-line'}`}
            />
            {d.label}
          </div>
        );
      })}
    </div>
  );
}
