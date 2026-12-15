type StatBlockProps = { value: number; unit: string; label: string };

/**
 * A big number with its unit and a small label, for use inside a <dl>.
 * DOM order is label then value (valid dt/dd); flex-col-reverse shows the number on top.
 * `data-count-to` lets the section count the number up.
 */
export default function StatBlock({ value, unit, label }: StatBlockProps) {
  return (
    <div className="flex flex-col-reverse justify-end border-t border-line pt-6">
      <dt className="mt-2 text-small text-ink-soft">{label}</dt>
      <dd className="font-display text-h2 font-light tracking-[-0.02em]">
        <span data-count-to={value}>{value}</span>
        {unit && <span className="ml-1.5 text-[0.5em] text-ink-soft">{unit}</span>}
      </dd>
    </div>
  );
}
