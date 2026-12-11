import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppData, seedData} from '../model';

// Existing installs keep their data under this key. Do not rename it.
export const STORAGE_KEY = 'purrpal.v1';

export async function loadAppData(): Promise<AppData | null> {
  const v = await AsyncStorage.getItem(STORAGE_KEY);
  if (!v) return null;
  const saved = JSON.parse(v);
  const base = seedData();
  const restored = {
    ...base,
    ...saved,
    social: {
      ...base.social,
      ...saved.social,
      blockedNames: saved.social?.blockedNames || {},
      blockedIds: saved.social?.blockedIds || [],
      reactions: saved.social?.reactions || {},
      notes: saved.social?.notes || [],
    },
  } as AppData;
  restored.cats = restored.cats
    .map((c) => {
      // Older versions stored the cat's age in birthYear; convert it back to a year.
      const savedYear = Number(c.birthYear);
      const repairedYear =
        savedYear < 1900 ? new Date().getFullYear() - Math.max(0, Math.min(30, savedYear)) : savedYear;
      return {...c, birthYear: repairedYear, weights: Array.isArray(c.weights) ? c.weights : []};
    })
    .map((c) => (c.id === 'miso' && c.name === 'Miso' ? {...c, name: 'Luna'} : c));
  return restored;
}

export function saveAppData(data: AppData) {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
