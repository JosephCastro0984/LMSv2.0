import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export default function ThemeToggle() {
  const { toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title="Switch light / dark mode"
      aria-label="Switch light / dark mode"
      className="p-2 rounded-lg bg-dark-card border border-dark-border text-gray-300 hover:text-strong hover:bg-dark-hover transition-all cursor-pointer"
    >
      <span className="hidden dark:inline-flex">
        <Sun className="w-4 h-4" />
      </span>
      <span className="inline-flex dark:hidden">
        <Moon className="w-4 h-4" />
      </span>
    </button>
  )
}
