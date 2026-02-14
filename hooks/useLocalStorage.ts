
import { useState, useEffect, useCallback } from 'react';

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

  // Debounced function to update localStorage
  const debouncedSetLocalStorage = useCallback(
    (value: T) => {
      try {
        if (typeof window !== 'undefined') {
          // Use setTimeout to debounce the localStorage update
          const timeoutId = setTimeout(() => {
            window.localStorage.setItem(key, JSON.stringify(value));
          }, 300); // 300ms debounce

          // Clear the timeout if the component unmounts or value changes quickly
          return () => clearTimeout(timeoutId);
        }
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key]
  );

  // Update localStorage with debouncing
  useEffect(() => {
    return debouncedSetLocalStorage(storedValue);
  }, [storedValue, debouncedSetLocalStorage]);

  // Return a setter that also updates state immediately
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Update state immediately for UI responsiveness
      setStoredValue(valueToStore);
    },
    [storedValue]
  );

  return [storedValue, setValue] as const;
}
