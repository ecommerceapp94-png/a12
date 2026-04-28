import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useAsyncStorageState<T>(
  key: string,
  initial: T,
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  const lastWrittenRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(key);
        if (!cancelled && stored != null) {
          const parsed = JSON.parse(stored) as T;
          setValue(parsed);
          lastWrittenRef.current = stored;
        }
      } catch {
        // ignore corrupt / missing JSON
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        const serialized = JSON.stringify(resolved);
        if (serialized !== lastWrittenRef.current) {
          lastWrittenRef.current = serialized;
          AsyncStorage.setItem(key, serialized).catch(() => undefined);
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update, hydrated];
}
