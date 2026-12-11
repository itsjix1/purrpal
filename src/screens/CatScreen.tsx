import React from 'react';
import {Alert, Image, Pressable, Text, View} from 'react-native';
import Card from '../components/Card';
import Header from '../components/Header';
import Metric from '../components/Metric';
import Pill from '../components/Pill';
import ProfileExtras from '../components/ProfileExtras';
import Section from '../components/Section';
import type {ModalKind} from '../hooks/useEditorModal';
import {localizedCatName} from '../i18n';
import {useLocale} from '../i18n/LocaleContext';
import {getCatAgeYears} from '../lib/care';
import {AppData, Cat, HealthItem, Lang} from '../model';
import {colors as C} from '../theme';
import {styles, weightStyles} from '../styles';

// True when the log date is within the last `days` days (0 means no limit).
const isWithinDays = (date: string, days: number) =>
  !days || Date.now() - new Date(date).getTime() <= days * 86400000;

const healthTitle = (h: HealthItem, l: Lang) =>
  typeof h.title === 'string' ? h.title : h.title[l] || h.title.en;

type Props = {
  data: AppData;
  cat: Cat;
  set: (patch: Partial<AppData>) => void;
  setData: (data: AppData) => void;
  logDays: number;
  setLogDays: (days: number) => void;
  openModal: (kind: ModalKind, edit?: boolean) => void;
  openWeightModal: (index?: number) => void;
  pickPhoto: () => void;
};

// My cat tab: profile, weight history, vaccines, health log, and privacy/community settings.
export default function CatScreen({
  data,
  cat,
  set,
  setData,
  logDays,
  setLogDays,
  openModal,
  openWeightModal,
  pickPhoto,
}: Props) {
  const {lang, T, dirText, row} = useLocale();
  const catAgeYears = getCatAgeYears(cat);
  const weightEntries = cat?.weights || [];
  const validWeights = weightEntries.map((entry) => entry.value).filter(Number.isFinite);
  const minLoggedWeight = validWeights.length ? Math.min(...validWeights) : 0;
  const maxLoggedWeight = validWeights.length ? Math.max(...validWeights) : 0;
  const weightBarHeight = (value: number) => {
    const range = maxLoggedWeight - minLoggedWeight;
    const scaled = range > 0 ? 14 + ((value - minLoggedWeight) / range) * 46 : 37;
    return Math.max(14, Math.min(60, Number.isFinite(scaled) ? scaled : 14));
  };
  const removeWeight = (index: number) =>
    Alert.alert(T.deleteWeight, T.confirmDeleteWeight, [
      {text: T.cancel, style: 'cancel'},
      {
        text: T.deleteWeight,
        style: 'destructive',
        onPress: () => {
          if (!cat) return;
          const weights = cat.weights.filter((_, i) => i !== index);
          const currentWeight =
            index === cat.weights.length - 1 && weights.length
              ? weights[weights.length - 1].value
              : cat.weight;
          set({cats: data.cats.map((c) => (c.id === cat.id ? {...c, weight: currentWeight, weights} : c))});
        },
      },
    ]);
  const visibleLogs = data.logs.filter(
    (l) => (l.catId === cat?.id || (!l.catId && data.cats.length === 1)) && isWithinDays(l.date, logDays),
  );
  const toggleHealth = (id: string) =>
    set({health: data.health.map((h) => (h.id === id ? {...h, done: !h.done} : h))});
  return (
    <>
      <Header title={T.profile} sub={T.cat} />
      <Card style={styles.catCard}>
        <View style={[row, {alignItems: 'center'}]}>
          <Pressable onPress={pickPhoto} style={styles.avatar}>
            {cat?.avatar ? (
              <Image source={{uri: cat.avatar}} style={styles.avatarImg} />
            ) : (
              <Text style={{fontSize: 40}}>🐈</Text>
            )}
          </Pressable>
          <View style={{flex: 1}}>
            <Text style={[styles.catName, dirText]}>{localizedCatName(T, cat?.name, cat?.id)}</Text>
            <Text style={[styles.small, dirText]}>{cat?.breed}</Text>
          </View>
          <Pressable onPress={() => openModal('cat', true)}>
            <Text style={styles.link}>{T.edit}</Text>
          </Pressable>
        </View>
        <View style={styles.divider} />
        <View style={[row, {justifyContent: 'space-between'}]}>
          <Metric
            label={T.age}
            value={`${new Intl.NumberFormat(lang === 'ar' ? 'ar' : 'en').format(catAgeYears)} ${T.years}`}
          />
          <Metric
            label={T.weight}
            value={`${new Intl.NumberFormat(lang === 'ar' ? 'ar' : 'en', {maximumFractionDigits: 1}).format(cat?.weight || 0)} ${T.kg}`}
          />
          <View>
            <Text style={styles.metricLabel}>{T.neutered}</Text>
            <Text style={styles.metricValue}>{cat?.neutered ? T.yes : T.no}</Text>
          </View>
        </View>
        <Pressable onPress={() => openModal('cat', false)} style={styles.addLink}>
          <Text style={[styles.link, dirText]}>＋ {T.addCat}</Text>
        </Pressable>
        {data.cats.length > 1 && (
          <View style={[styles.catSwitch, row]}>
            {data.cats.map((c) => (
              <Pill
                key={c.id}
                text={localizedCatName(T, c.name, c.id)}
                active={cat?.id === c.id}
                onPress={() => set({activeCat: c.id})}
              />
            ))}
          </View>
        )}
        <Text
          style={[
            styles.small,
            dirText,
            {marginTop: 10, flexShrink: 1, alignSelf: 'stretch', lineHeight: 22},
          ]}>
          {T.profileNote}
        </Text>
      </Card>
      <Card style={weightStyles.card}>
        <Section title={T.weight} />
        <View style={[styles.weightChart, row, {overflow: 'hidden'}]}>
          {weightEntries.map((w, i) => (
            <View key={w.id || w.date + '-' + i} style={styles.weightPoint}>
              <View style={[styles.weightDot, {height: weightBarHeight(w.value)}]} />
              <Text style={styles.chartLabel}>
                {new Intl.NumberFormat(lang === 'ar' ? 'ar' : 'en', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                }).format(w.value)}
              </Text>
            </View>
          ))}
        </View>
        {weightEntries.length > 0 && (
          <View style={weightStyles.history}>
            {weightEntries
              .map((w, i) => ({entry: w, index: i}))
              .reverse()
              .map(({entry: w, index: i}) => (
                <View key={w.id || w.date + '-' + i} style={[weightStyles.historyRow, row]}>
                  <View style={{flex: 1}}>
                    <Text style={[styles.itemTitle, dirText]}>
                      {new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', {
                        month: 'short',
                        year: 'numeric',
                      }).format(new Date(w.date + '-01T12:00:00'))}
                    </Text>
                    <Text style={[styles.small, dirText]}>
                      {new Intl.NumberFormat(lang === 'ar' ? 'ar' : 'en', {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      }).format(w.value)}{' '}
                      {T.kg}
                    </Text>
                  </View>
                  <Pressable onPress={() => openWeightModal(i)} style={weightStyles.action}>
                    <Text style={[styles.link, dirText]}>{T.editWeight}</Text>
                  </Pressable>
                  <Pressable onPress={() => removeWeight(i)} style={weightStyles.action}>
                    <Text style={[weightStyles.deleteLink, dirText]}>{T.deleteWeight}</Text>
                  </Pressable>
                </View>
              ))}
          </View>
        )}
        <Pressable onPress={() => openWeightModal()} style={styles.addLink}>
          <Text style={[styles.link, dirText]}>＋ {T.addWeight}</Text>
        </Pressable>
      </Card>
      <Card>
        <Section title={T.vaccines} right={`＋ ${T.addHealth}`} onRight={() => openModal('health')} />
        {data.health
          .filter((h) => h.catId === cat?.id || (!h.catId && data.cats.length === 1))
          .map((h) => (
            <View key={h.id} style={[styles.listRow, row]}>
              <View style={{flex: 1}}>
                <Text style={[styles.itemTitle, dirText]}>{healthTitle(h, lang)}</Text>
                <Text style={[styles.small, dirText]}>
                  {h.kind === 'vaccine' ? T.vaccines : T.upcoming} ·{' '}
                  {new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }).format(new Date(h.due + 'T12:00:00'))}
                </Text>
              </View>
              <Pressable
                onPress={() => toggleHealth(h.id)}
                style={[styles.badge, {backgroundColor: h.done ? C.mintPale : C.amberPale}]}>
                <Text style={{fontSize: 12, color: h.done ? C.mintDeep : '#8C6508'}}>
                  {h.done ? T.done : T.markDone}
                </Text>
              </Pressable>
            </View>
          ))}
      </Card>
      <Card>
        <Section title={T.healthLog} right={`＋ ${T.addLog}`} onRight={() => openModal('log')} />
        <View style={[row, {marginBottom: 7}]}>
          <Pill text={T.all} active={!logDays} onPress={() => setLogDays(0)} />
          <Pill text={T.sevenDays} active={!!logDays} onPress={() => setLogDays(7)} />
        </View>
        {visibleLogs.length ? (
          visibleLogs.map((l) => (
            <View key={l.id} style={styles.logRow}>
              <Text style={[styles.itemTitle, dirText]}>
                {T[l.kind] || l.kind} · {l.date}
              </Text>
              <Text style={[styles.small, dirText]}>{l.note}</Text>
            </View>
          ))
        ) : (
          <Text style={[styles.small, dirText]}>{T.empty}</Text>
        )}
      </Card>
      <ProfileExtras
        data={data}
        cat={{...cat, name: localizedCatName(T, cat?.name, cat?.id)}}
        lang={lang}
        copy={T}
        onSocialChange={(social) => set({social})}
        onRestore={setData}
      />
    </>
  );
}
