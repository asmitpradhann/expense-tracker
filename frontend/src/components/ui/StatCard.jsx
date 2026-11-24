const textColors = {
  green: 'text-green-600 dark:text-green-400',
  red: 'text-red-600 dark:text-red-400',
  blue: 'text-blue-600 dark:text-blue-400',
  orange: 'text-orange-600 dark:text-orange-400',
}

export default function StatCard({ label, value, color = 'blue' }) {
  return (
    <div className="rounded border border-gray-300 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${textColors[color]}`}>{value}</p>
    </div>
  )
}
