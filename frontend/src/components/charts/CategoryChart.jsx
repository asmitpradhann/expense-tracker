import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartTooltip from './ChartTooltip'
import { shortNumber, useChartColors } from './chartColors'

// this month's spending per category as horizontal bars (biggest first, already sorted by the API)
export default function CategoryChart({ data, formatMoney }) {
  const colors = useChartColors()
  const rows = data.map((c) => ({ label: c.label, total: Number(c.total) }))
  const height = Math.max(160, rows.length * 36 + 40) // grow with the number of categories

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke={colors.grid} />
          <XAxis type="number" tickFormatter={shortNumber} tickLine={false} axisLine={false} tick={{ fill: colors.axis, fontSize: 12 }} />
          <YAxis
            type="category"
            dataKey="label"
            width={92}
            tickLine={false}
            axisLine={false}
            tick={{ fill: colors.axis, fontSize: 12 }}
          />
          <Tooltip cursor={{ fill: colors.grid, opacity: 0.5 }} content={<ChartTooltip formatValue={formatMoney} />} />
          <Bar dataKey="total" name="Spent" fill={colors.expenses} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
