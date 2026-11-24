import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <button onClick={toggleTheme} className={`text-sm underline ${className}`}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
