import { useState, useEffect } from "react";

/**
 * Delays updating a value until the user stops changing it.
 * Use for search inputs so we don't query the DB on every keystroke.
 *
 * @param value - The raw input value that changes on every keystroke
 * @param delay - Milliseconds to wait after the last change (default 400ms)
 * @returns The debounced value (only updates after `delay` ms of inactivity)
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
