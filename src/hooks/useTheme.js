import { useCallback, useState } from 'react'

export function useTheme() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.classList.toggle('dark')
    setIsDark(next)
    try { localStorage.setItem('libtrack-theme', next ? 'dark' : 'light') } catch (e) { /* ignore */ }
  }, [])

  return { isDark, toggleTheme }
}
