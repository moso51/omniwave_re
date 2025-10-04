
import { useEffect, useState } from 'react';

type Serializer<T> = (value: T) => string;
type Deserializer<T> = (value: string) => T;

interface UsePersistentStateOptions<T> {
  serializer?: Serializer<T>;
  deserializer?: Deserializer<T>;
  storage?: Storage;
}

const defaultSerialize = <T,>(value: T) => JSON.stringify(value);

const defaultDeserialize = <T,>(value: string) => JSON.parse(value) as T;

export function usePersistentState<T>(
  key: string,
  getDefault: () => T,
  options: UsePersistentStateOptions<T> = {}
) {
  const storage = options.storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  const serialize = options.serializer ?? defaultSerialize<T>;
  const deserialize = options.deserializer ?? defaultDeserialize<T>;

  const [state, setState] = useState<T>(() => {
    if (!storage) {
      return getDefault();
    }

    try {
      const stored = storage.getItem(key);
      if (stored == null) {
        return getDefault();
      }
      return deserialize(stored);
    } catch (error) {
      console.error(`Failed to load "${key}" from storage`, error);
      return getDefault();
    }
  });

  useEffect(() => {
    if (!storage) {
      return;
    }
    try {
      storage.setItem(key, serialize(state));
    } catch (error) {
      console.error(`Failed to save "${key}" to storage`, error);
    }
  }, [key, serialize, state, storage]);

  return [state, setState] as const;
}
