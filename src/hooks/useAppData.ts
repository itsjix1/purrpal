import {useEffect, useState} from 'react';
import {AppData, seedData} from '../model';
import {loadAppData, saveAppData} from '../lib/storage';

// Holds all app data, loads it from AsyncStorage once, and saves every change after that.
export function useAppData() {
  const [data, setData] = useState<AppData>(seedData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const restored = await loadAppData();
        if (restored) setData(restored);
      } catch {
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (ready) saveAppData(data).catch(() => {});
  }, [data, ready]);

  const set = (patch: Partial<AppData>) => setData((d) => ({...d, ...patch}));

  return {data, setData, ready, set};
}
