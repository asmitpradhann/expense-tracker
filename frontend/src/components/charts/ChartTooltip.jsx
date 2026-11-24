// simple tooltip box used by all charts (recharts passes active/payload/label)
export default function ChartTooltip({ active, payload, label, formatValue }) {
  if (!active || !payload || payload.length === 0) return null
  const title = payload[0].payload?.fullLabel || label
  return (
    <div className="rounded border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-gray-600 dark:bg-gray-800">
      {title && <p className="mb-1 font-semibold">{title}</p>}
      {payload.map((item) => (
        <p key={item.dataKey} className="flex items-center gap-2">
          <span className="inline-block size-2.5 rounded-sm" style={{ backgroundColor: item.color || item.fill }} />
          <span className="text-gray-600 dark:text-gray-300">{item.name}:</span>
          <span className="font-medium">{formatValue(item.value)}</span>
        </p>
      ))}
    </div>
  )
}
