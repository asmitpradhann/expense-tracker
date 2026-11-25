import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartTooltip from './ChartTooltip'
import { shortNumber, useChartColors } from './chartColors'

// total savings so far (running total) over time, one line.
// data: [{ label, fullLabel, cumulative_savings: "123.00" }]
export default function SavingsChart({ data, formatMoney, height = 260 }) {
  const colors = useChartColors()
  const rows = data.map((d) => ({ ...d, savings: Number(d.cumulative_savings) }))
  const showDots = rows.length <= 31 // too many dots look messy on long daily reports

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={colors.grid} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            tick={{ fill: colors.axis, fontSize: 12 }}
            interval="preserveStartEnd"
            minTickGap={12}
          />
          <YAxis tickFormatter={shortNumber} tickLine={false} axisLine={false} width={44} tick={{ fill: colors.axis, fontSize: 12 }} />
          <ReferenceLine y={0} stroke={colors.axis} strokeDasharray="4 4" />
          <Tooltip cursor={{ stroke: colors.axis, strokeWidth: 1 }} content={<ChartTooltip formatValue={formatMoney} />} />
          <Line
            type="monotone"
            dataKey="savings"
            name="Total saved"
            stroke={colors.savings}
            strokeWidth={2}
            dot={showDots ? { r: 4, fill: colors.savings, stroke: colors.surface, strokeWidth: 2 } : false}
            activeDot={{ r: 5, stroke: colors.surface, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
