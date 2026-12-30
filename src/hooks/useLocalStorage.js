import { useEffect, useState } from 'react';

/**
 * Works like useState, but also saves the value in localStorage.
 *
 * 1. On the first render, read the saved value (or use the initial value).
 * 2. Whenever the value changes, write the new value to the browser.
 *
 * This is what makes tasks and the chosen theme survive a page refresh.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const savedValue = window.localStorage.getItem(key);
      return savedValue === null ? initialValue : JSON.parse(savedValue);
    } catch {
      // Broken JSON, unavailable storage, or privacy mode: fall back safely.
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // A full storage quota should never crash the app.
    }
  }, [key, value]);

  return [value, setValue];
}
