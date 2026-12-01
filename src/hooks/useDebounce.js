'use client';
import { useState, useEffect } from 'react';

/**
 * Custom Hook de Optimización de Rendimiento: useDebounce
 * Retrasa la propagación de búsquedas frecuentes para evitar re-renders
 * y filtrados innecesarios en cada pulsación de teclado.
 */
export function useDebounce(value, delay = 220) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
