import { useEffect, useState } from 'react';

const KEY = 'funkelei-v1';
const empty = { profiles: {}, active: null };

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return data?.profiles ? data : empty;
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
