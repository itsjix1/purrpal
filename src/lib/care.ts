import {AppData, Cat, dateKey, todayKey} from '../model';

export function getCareProgress(data: AppData) {
  const completed = data.completions[todayKey()] || [];
  const daily = data.routines.filter((x) => x.cadence === 'daily');
  const doneCount = daily.filter((x) => completed.includes(x.id)).length;
  const pct = daily.length ? Math.round((doneCount / daily.length) * 100) : 0;
  return {completed, daily, doneCount, pct};
}

// Consecutive days (counting back from today) on which every daily routine was done.
export function getStreak(data: AppData) {
  let n = 0;
  for (let i = 0; i < 365; i++) {
    let d = new Date();
    d.setDate(d.getDate() - i);
    let k = dateKey(d);
    let tasks = data.completions[k] || [];
    let needed = data.routines.filter((x) => x.cadence === 'daily').map((x) => x.id);
    if (needed.length && needed.every((x) => tasks.includes(x))) n++;
    else if (i > 0) break;
  }
  return n;
}

export const getActiveCat = (data: AppData) => data.cats.find((c) => c.id === data.activeCat) || data.cats[0];

export const getCatAgeYears = (cat?: Cat) =>
  cat ? Math.min(30, Math.max(0, new Date().getFullYear() - cat.birthYear)) : 0;
