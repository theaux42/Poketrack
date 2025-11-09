"use client";

import { useEffect, useRef, useState } from "react";

export const usePersistentState = <T,>(
  storageKey: string,
  defaultValue: T,
): [T, React.Dispatch<React.SetStateAction<T>>, boolean] => {
  const [value, setValue] = useState<T>(defaultValue);
  const [isReady, setIsReady] = useState(false);
  const isInitialised = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || isInitialised.current) {
      return;
    }

    try {
      const storedValue = window.localStorage.getItem(storageKey);
      if (storedValue) {
        setValue(JSON.parse(storedValue));
      }
    } catch (error) {
      console.warn("Failed to read tracked data from localStorage", error);
    } finally {
      isInitialised.current = true;
      setIsReady(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!isReady || typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (error) {
      console.warn("Failed to persist tracked data to localStorage", error);
    }
  }, [storageKey, value, isReady]);

  return [value, setValue, isReady];
};
