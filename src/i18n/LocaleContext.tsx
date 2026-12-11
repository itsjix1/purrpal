import React, {createContext, ReactNode, useContext} from 'react';
import type {Lang} from '../model';
import {Copy, getCopy, getDirection} from '.';

type Locale = ReturnType<typeof getDirection> & {
  lang: Lang;
  rtl: boolean;
  T: Copy;
  switchLang: () => void;
};

const LocaleContext = createContext<Locale | null>(null);

export function LocaleProvider({
  lang,
  switchLang,
  children,
}: {
  lang: Lang;
  switchLang: () => void;
  children: ReactNode;
}) {
  const rtl = lang === 'ar';
  const value: Locale = {lang, rtl, T: getCopy(lang), switchLang, ...getDirection(rtl)};
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const locale = useContext(LocaleContext);
  if (!locale) throw new Error('useLocale must be used inside LocaleProvider');
  return locale;
}
