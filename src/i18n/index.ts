import type {Lang} from '../model';
import ar from './ar.json';
import en from './en.json';

export {ar, en};

export type Copy = Record<string, string>;

// Returns the imported JSON object itself so its identity stays stable between renders.
export const getCopy = (lang: Lang): Copy => (lang === 'ar' ? ar : en);

export const getDirection = (rtl: boolean) => ({
  dirText: {
    textAlign: rtl ? ('right' as const) : ('left' as const),
    writingDirection: rtl ? ('rtl' as const) : ('ltr' as const),
  },
  row: {flexDirection: (rtl ? 'row-reverse' : 'row') as 'row' | 'row-reverse'},
});

// The sample cat is stored as "Luna" and shown with its localized default name.
export const localizedCatName = (T: Copy, value?: string, id?: string) =>
  id === 'miso' && (value === 'Luna' || value === 'لونا') ? T.defaultCatName : value || T.defaultCatName;
