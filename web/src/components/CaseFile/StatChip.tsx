export default function StatChip({
  label,
  value,
  title,
}: {
  label: string
  value: string
  title?: string
}) {
  return (
    <div title={title} className="plate plate-teal flex items-baseline gap-2 px-4 py-2 pl-3.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{label}</span>
      <span className="font-display font-semibold text-base font-tabular text-ink">{value}</span>
    </div>
  )
}
