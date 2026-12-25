import { useCallback, useRef, useState } from 'react';
import { deepClone } from '../utils/id';

export function useUndoHistory<T>(maxLength = 40) {
  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const [, setTick] = useState(0);

  const bump = () => setTick((t) => t + 1);

  const reset = useCallback(() => {
    pastRef.current = [];
    futureRef.current = [];
    bump();
  }, []);

  const pushSnapshot = useCallback(
    (snapshot: T) => {
      pastRef.current.push(deepClone(snapshot));
      if (pastRef.current.length > maxLength) {
        pastRef.current.shift();
      }
      futureRef.current = [];
      bump();
    },
    [maxLength]
  );

  const undo = useCallback((current: T): T | null => {
    const prev = pastRef.current.pop();
    if (!prev) return null;
    futureRef.current.push(deepClone(current));
    bump();
    return deepClone(prev);
  }, []);

  const redo = useCallback((current: T): T | null => {
    const next = futureRef.current.pop();
    if (!next) return null;
    pastRef.current.push(deepClone(current));
    bump();
    return deepClone(next);
  }, []);

  return {
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
    pushSnapshot,
    undo,
    redo,
    reset,
  };
}
