import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// remove rendered components after each test
afterEach(() => {
  cleanup()
  localStorage.clear()
})

// jsdom doesn't have matchMedia (ThemeContext uses it)
if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}
