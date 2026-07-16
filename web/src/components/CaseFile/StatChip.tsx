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
    <div
      title={title}
      className="flex items-baseline gap-1.5 px-2.5 py-1 rounded border border-line bg-bg/40"
    >
      <span className="text-[10px] uppercase tracking-wider text-dim">{label}</span>
      <span className="font-mono text-sm font-tabular">{value}</span>
    </div>
  )
}
