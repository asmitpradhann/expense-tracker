import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ChartTooltip from './ChartTooltip'
import { shortNumber, useChartColors } from './chartColors'

// income vs expenses for each month (data comes from the dashboard API: monthly_trend)
export default function MonthlyTrendChart({ data, formatMoney }) {
  const colors = useChartColors()

  // API sends amounts as strings, recharts needs numbers
  const rows = data.map((m) => ({
    label: m.label.split(' ')[0], // "Nov 2026" -> "Nov"
    fullLabel: m.label,
    income: Number(m.income),
    expenses: Number(m.expenses),
  }))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="25%">
          <CartesianGrid vertical={false} stroke={colors.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: colors.grid }} tick={{ fill: colors.axis, fontSize: 12 }} />
          <YAxis
            tickFormatter={shortNumber}
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fill: colors.axis, fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: colors.grid, opacity: 0.5 }}
            content={<ChartTooltip formatValue={formatMoney} />}
          />
          <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 13, color: colors.axis }} />
          <Bar dataKey="income" name="Income" fill={colors.income} radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Bar dataKey="expenses" name="Expenses" fill={colors.expenses} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
