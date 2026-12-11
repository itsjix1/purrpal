import React from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import Card from '../components/Card';
import Header from '../components/Header';
import Section from '../components/Section';
import {localizedCatName} from '../i18n';
import {useLocale} from '../i18n/LocaleContext';
import {getCareProgress, getStreak} from '../lib/care';
import {AppData, Cat, dateKey, todayKey} from '../model';
import {colors as C} from '../theme';
import {styles} from '../styles';

const actionIcons: {[k: string]: string} = {meal: '🥣', litter: '🧹', play: '🪶', water: '💧', groom: '🪮'};
const moods: {[k: string]: string} = {playful: '😸', sleepy: '😴', hungry: '😺', cuddly: '🥰', hiding: '🙈'};

type Props = {data: AppData; cat: Cat; set: (patch: Partial<AppData>) => void};

// Today tab: care progress, streak, quick-care buttons, mood check-in and the week chart.
export default function TodayScreen({data, cat, set}: Props) {
  const {lang, rtl, T, dirText, row} = useLocale();
  const {completed, daily, doneCount, pct} = getCareProgress(data);
  const streak = () => getStreak(data);
  const toggleCategory = (category: string) => {
    const ids = data.routines.filter((r) => r.category === category).map((r) => r.id);
    if (!ids.length) return;
    const allDone = ids.every((id) => completed.includes(id));
    const next = allDone ? completed.filter((id) => !ids.includes(id)) : [...new Set([...completed, ...ids])];
    set({completions: {...data.completions, [todayKey()]: next}});
  };
  return (
    <>
      <Header title={`${T.hello} ${localizedCatName(T, cat?.name, cat?.id)} 👋`} />
      <Card style={styles.hero}>
        <View style={[row, {alignItems: 'center'}]}>
          <View style={{flex: 1}}>
            <Text style={[styles.heroLabel, dirText]}>{T.careProgress}</Text>
            <Text style={[styles.heroSub, dirText]}>
              {doneCount} {T.of} {daily.length} {T.tasks} {T.complete}
            </Text>
          </View>
          <View style={styles.ring}>
            <Text style={styles.ringText}>{pct}%</Text>
          </View>
        </View>
        <View style={styles.progress}>
          <View
            style={[
              styles.progressFill,
              {width: `${pct}%`, left: rtl ? undefined : 0, right: rtl ? 0 : undefined},
            ]}
          />
        </View>
      </Card>
      <View style={[styles.streakCard, row]}>
        <Text style={{fontSize: 30}}>🔥</Text>
        <View style={{flex: 1}}>
          <Text style={[styles.streakNum, dirText]}>
            {streak()} {T.streak}
          </Text>
          <Text style={[styles.small, dirText]}>{T.streakHint}</Text>
        </View>
        <Text style={{fontSize: 27}}>✨</Text>
      </View>
      <Section title={T.quickCare} />
      <View style={[styles.actions, row]}>
        {(['meal', 'litter', 'play', 'water', 'groom'] as const).map((k) => {
          const ids = data.routines.filter((r) => r.category === k).map((r) => r.id);
          const done = ids.length > 0 && ids.every((id) => completed.includes(id));
          return (
            <Pressable
              key={k}
              onPress={() => toggleCategory(k)}
              style={[
                styles.action,
                {backgroundColor: done ? C.mintPale : C.paper, borderColor: done ? C.mint : C.border},
              ]}>
              <Text style={styles.actionIcon}>{actionIcons[k]}</Text>
              <Text style={styles.actionText}>{T[k]}</Text>
              <Text style={styles.check}>{done ? '✓' : '＋'}</Text>
            </Pressable>
          );
        })}
      </View>
      <Card>
        <Section title={T.mood} />
        <Text style={[styles.small, {marginTop: -5, marginBottom: 13}, dirText]}>{T.moodHint}</Text>
        <View style={[styles.moodRow, row]}>
          {Object.keys(moods).map((k) => (
            <Pressable
              key={k}
              onPress={() => set({moods: {...data.moods, [todayKey()]: k}})}
              style={[
                styles.mood,
                {
                  borderColor: data.moods[todayKey()] === k ? C.coral : C.border,
                  backgroundColor: data.moods[todayKey()] === k ? C.coralPale : C.paper,
                },
              ]}>
              <Text style={{fontSize: 23}}>{moods[k]}</Text>
              <Text style={styles.moodText}>{T[k]}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={data.moodNotes[todayKey()] || ''}
          onChangeText={(v) => set({moodNotes: {...data.moodNotes, [todayKey()]: v}})}
          placeholder={T.note}
          placeholderTextColor={C.muted}
          style={[styles.input, dirText, {marginTop: 12}]}
        />
      </Card>
      <Card style={{backgroundColor: C.lavenderPale}}>
        <Section title={T.thisWeek} />
        <View style={[styles.chart, row]}>
          {[0, 1, 2, 3, 4, 5, 6].map((_, i) => {
            let d = new Date();
            d.setDate(d.getDate() - (6 - i));
            let k = dateKey(d),
              n = (data.completions[k] || []).length,
              p = Math.min(100, Math.round((n / Math.max(1, daily.length)) * 100));
            return (
              <View key={i} style={styles.chartCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      {height: `${Math.max(8, p)}%`, backgroundColor: i === 6 ? C.coral : C.lavender},
                    ]}
                  />
                </View>
                <Text style={styles.chartLabel}>
                  {new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', {weekday: 'narrow'}).format(d)}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>
    </>
  );
}
