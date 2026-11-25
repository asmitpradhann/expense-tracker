import { Component } from 'react'

// If a page crashes while rendering, show a simple message instead of a blank white screen.
// (Error boundaries still have to be class components in React.)
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="mx-auto max-w-md rounded border border-red-300 bg-white p-6 text-center dark:border-red-800 dark:bg-gray-800">
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          This page ran into a problem. Your data is safe. Try reloading the page.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={() => window.location.reload()} className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
            Reload page
          </button>
          <a href="/dashboard" className="rounded bg-gray-200 px-4 py-2 text-sm text-gray-800 hover:bg-gray-300">
            Go to dashboard
          </a>
        </div>
      </div>
    )
  }
}
