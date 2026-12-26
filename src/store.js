import { useEffect, useState } from 'react';
import { upgrade } from './logic.js';

const KEY = 'funkelei-v1';
const empty = { profiles: {}, active: null };

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (!data?.profiles) return empty;
    for (const id in data.profiles) data.profiles[id] = upgrade(data.profiles[id]);
    return data;
  } catch {
    return empty;
  }
}

export function useStore() {
  const [state, setState] = useState(load);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [state]);
  return [state, setState, saveFailed];
}
