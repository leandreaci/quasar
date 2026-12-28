export default function TooltipBox({ title, rows }: { title: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-xl border border-line bg-raised px-3 py-2.5 text-sm">
      <p className="text-xs text-muted mb-1.5">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full" style={{ background: r.color }} />
          <span className="text-muted">{r.label}</span>
          <span className="ml-auto pl-4 font-semibold">{r.value}</span>
        </p>
      ))}
    </div>
  );
}
