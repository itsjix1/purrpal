import React from 'react';
import {Alert, Pressable, Text, View} from 'react-native';
import Card from '../components/Card';
import Header from '../components/Header';
import Pill from '../components/Pill';
import Section from '../components/Section';
import type {ModalKind} from '../hooks/useEditorModal';
import {useLocale} from '../i18n/LocaleContext';
import {getCareProgress} from '../lib/care';
import {AppData, Lang, Routine, dateKey, seedData, todayKey} from '../model';
import {colors as C} from '../theme';
import {styles} from '../styles';

const tTitle = (r: Routine, l: Lang) => r.title[l] || r.title.en;

type Props = {
  data: AppData;
  set: (patch: Partial<AppData>) => void;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  month: boolean;
  setMonth: (month: boolean) => void;
  openModal: (kind: ModalKind, edit?: boolean, routine?: Routine) => void;
};

// Routines & stats tab: routine checklist, weekly/monthly completion chart and data reset.
export default function RoutinesScreen({data, set, setData, month, setMonth, openModal}: Props) {
  const {lang, T, dirText, row} = useLocale();
  const {completed} = getCareProgress(data);
  const toggleRoutine = (id: string) => {
    const r = data.routines.find((x) => x.id === id);
    if (!r) return;
    const comp = data.completions[todayKey()] || [];
    setData((d) => ({
      ...d,
      routines: d.routines.map((x) => (x.id === id ? {...x, done: !x.done} : x)),
      completions: {
        ...d.completions,
        [todayKey()]: comp.includes(id) ? comp.filter((x) => x !== id) : [...comp, id],
      },
    }));
  };
  const reset = () =>
    Alert.alert(T.reset, 'Your sample profile and care data will be restored.', [
      {text: T.cancel, style: 'cancel'},
      {text: T.reset, style: 'destructive', onPress: () => setData({...seedData(), lang})},
    ]);
  return (
    <>
      <Header title={T.routines} sub={T.routineTitle} />
      <Card>
        <Section title={T.routineTitle} right={`＋ ${T.addRoutine}`} onRight={() => openModal('routine')} />
        {data.routines.map((r) => {
          let checked = completed.includes(r.id);
          return (
            <View key={r.id} style={[styles.routineRow, row]}>
              <Pressable
                onPress={() => toggleRoutine(r.id)}
                style={[
                  styles.checkbox,
                  {backgroundColor: checked ? C.mint : C.paper, borderColor: checked ? C.mint : C.border},
                ]}>
                <Text style={{color: C.white, fontWeight: '900'}}>{checked ? '✓' : ''}</Text>
              </Pressable>
              <Pressable onPress={() => openModal('routine', true, r)} style={{flex: 1}}>
                <Text style={[styles.itemTitle, dirText]}>{tTitle(r, lang)}</Text>
                <Text style={[styles.small, dirText]}>
                  {r.cadence === 'daily' ? T.daily : T.weekly} · {T.edit}
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  Alert.alert(T.remove, tTitle(r, lang), [
                    {text: T.cancel, style: 'cancel'},
                    {
                      text: T.remove,
                      style: 'destructive',
                      onPress: () => set({routines: data.routines.filter((x) => x.id !== r.id)}),
                    },
                  ])
                }>
                <Text style={{color: C.muted, fontSize: 18}}>×</Text>
              </Pressable>
            </View>
          );
        })}
      </Card>
      <Card style={{backgroundColor: C.lavenderPale}}>
        <View style={[row, {alignItems: 'center'}]}>
          <Text style={[styles.heroLabel, {flex: 1}, dirText]}>{month ? T.monthly : T.weeklyChart}</Text>
          <View style={[row]}>
            <Pill text={T.sevenDays} active={!month} onPress={() => setMonth(false)} />
            <Pill text={T.monthly} active={month} onPress={() => setMonth(true)} />
          </View>
        </View>
        <Text style={[styles.small, dirText, {marginTop: 5}]}>
          {T.doneToday}: {completed.length} / {data.routines.length}
        </Text>
        <View style={[styles.chart, row]}>
          {Array.from({length: month ? 4 : 7}, (_, i) => {
            let d = new Date();
            d.setDate(d.getDate() - (month ? (3 - i) * 7 : 6 - i));
            let n = month
              ? Array.from({length: 7}, (_, j) => {
                  let day = new Date(d);
                  day.setDate(day.getDate() - j);
                  return (data.completions[dateKey(day)] || []).length;
                }).reduce((a, b) => a + b, 0)
              : (data.completions[dateKey(d)] || []).length;
            let total = Math.max(1, data.routines.length * (month ? 7 : 1));
            let p = Math.min(100, Math.round((n / total) * 100));
            return (
              <View key={i} style={styles.chartCol}>
                <View style={styles.barTrack}>
                  <View style={[styles.bar, {height: `${Math.max(6, p)}%`, backgroundColor: C.lavender}]} />
                </View>
                <Text style={styles.chartLabel}>
                  {month
                    ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', {
                        month: 'short',
                        day: 'numeric',
                      }).format(d)
                    : new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', {weekday: 'narrow'}).format(d)}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>
      <Pressable onPress={reset} style={styles.reset}>
        <Text style={styles.resetText}>{T.reset}</Text>
      </Pressable>
    </>
  );
}
