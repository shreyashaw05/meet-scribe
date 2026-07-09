import { useEffect, useState } from 'react';

declare const chrome: any;

export function useChromeStorage<T>(
  key: string,
  defaultValue: T
): [T, (val: T | ((prev: T) => T)) => void, boolean] {
  const [state, setState] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch initial value from storage
    chrome.storage.local.get([key], (result: any) => {
      if (result[key] !== undefined) {
        setState(result[key]);
      }
      setLoading(false);
    });

    // Listen for storage changes from background scripts or popup pages
    const listener = (changes: { [key: string]: any }, areaName: string) => {
      if (areaName === 'local' && changes[key]) {
        setState(changes[key].newValue !== undefined ? changes[key].newValue : defaultValue);
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => {
      chrome.storage.onChanged.removeListener(listener);
    };
  }, [key, defaultValue]);

  const setStorageValue = (newValue: T | ((prev: T) => T)) => {
    setState((prev) => {
      const resolvedValue = newValue instanceof Function ? newValue(prev) : newValue;
      chrome.storage.local.set({ [key]: resolvedValue });
      return resolvedValue;
    });
  };

  return [state, setStorageValue, loading];
}
