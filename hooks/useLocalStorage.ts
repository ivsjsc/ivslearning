
import { useState, useEffect } from 'react';

/**
 * A custom hook that manages state and synchronizes it with window.localStorage.
 * @param key The key to use in localStorage.
 * @param initialValue The value to use if no value is found in localStorage.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // Use a lazy initializer for the state to avoid unnecessary localStorage access on re-renders
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      // If item exists, parse it; otherwise return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage whenever the storedValue or key changes
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
