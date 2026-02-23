import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Combines multiple class names intelligently using clsx and tailwind-merge.
 * - clsx: handles conditional & array-based classes
 * - twMerge: merges TailwindCSS classes safely to prevent conflicts
 *
 * Example:
 * cn("px-4 py-2", isActive && "bg-blue-500", "text-white")
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Utility to generate random IDs for animations or unique keys.
 */
export function randomId(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Debounce utility – delays function execution until user stops triggering it.
 */
export function debounce(fn, delay = 300) {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => fn(...args), delay)
  }
}

/**
 * Throttle utility – ensures a function runs at most once in a time frame.
 */
export function throttle(fn, limit = 300) {
  let inThrottle
  return (...args) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}
