import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {en} from '../i18n';
import {useLocale} from '../i18n/LocaleContext';
import {Tab} from '../model';
import {colors as C} from '../theme';
import {styles} from '../styles';

const labels: {[k: string]: keyof typeof en} = {
  today: 'today',
  cat: 'cat',
  routines: 'routines',
  safety: 'safety',
};

type Props = {tab: Tab; onChange: (tab: Tab) => void; bottomInset: number};

export default function TabBar({tab, onChange, bottomInset}: Props) {
  const {T, row} = useLocale();
  return (
    <View style={[styles.nav, row, {paddingBottom: Math.max(7, bottomInset)}]}>
      {(['today', 'cat', 'routines', 'safety'] as Tab[]).map((k, i) => (
        <Pressable
          key={k}
          accessibilityRole="tab"
          accessibilityState={{selected: tab === k}}
          onPress={() => onChange(k)}
          style={[styles.navItem, tab === k && styles.navActive]}>
          <Text style={{fontSize: 19}}>{['☀️', '🐈', '📊', '🌿'][i]}</Text>
          <Text numberOfLines={1} style={[styles.navText, {color: tab === k ? C.ink : C.muted}]}>
            {T[k === 'routines' ? 'routinesTab' : labels[k]]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
