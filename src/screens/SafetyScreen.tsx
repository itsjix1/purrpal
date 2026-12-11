import React from 'react';
import {Linking, Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import Card from '../components/Card';
import Header from '../components/Header';
import Pill from '../components/Pill';
import Section from '../components/Section';
import {useLocale} from '../i18n/LocaleContext';
import {SAFETY_SOURCES, safetyItems as safety} from '../lib/safetyGuide';
import {colors as C} from '../theme';
import {styles} from '../styles';

type Props = {
  filter: string;
  setFilter: (filter: string) => void;
  query: string;
  setQuery: (query: string) => void;
};

// Safety tab: searchable list of safe and toxic foods, plants and household items, plus tips.
export default function SafetyScreen({filter, setFilter, query, setQuery}: Props) {
  const {lang, T, dirText, row} = useLocale();
  const items = safety.filter(
    (x) =>
      (filter === 'all' || x.cat === filter) &&
      `${x.name.en} ${x.name.ar}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <Header title={T.safetyTitle} sub={T.safety} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={T.search}
        placeholderTextColor={C.muted}
        style={[styles.input, dirText]}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.filters, row]}>
        {['all', 'foods', 'plants', 'home'].map((k) => (
          <Pill key={k} text={T[k]} active={filter === k} onPress={() => setFilter(k)} />
        ))}
      </ScrollView>
      {items.map((x, i) => {
        let statusT = T[x.status];
        let tint = x.status === 'toxic' ? '#FFF0ED' : x.status === 'caution' ? C.amberPale : C.mintPale;
        let fg = x.status === 'toxic' ? C.danger : x.status === 'caution' ? '#9B710E' : C.mintDeep;
        return (
          <Card key={i} style={styles.safeCard}>
            <View style={[row, {alignItems: 'center'}]}>
              <View style={{flex: 1}}>
                <Text style={[styles.itemTitle, dirText]}>{x.name[lang]}</Text>
                <Text style={[styles.small, dirText]}>{T[x.cat]}</Text>
              </View>
              <View style={[styles.badge, {backgroundColor: tint}]}>
                <Text style={{color: fg, fontWeight: '800', fontSize: 12}}>{statusT}</Text>
              </View>
            </View>
            <Text style={[styles.safeDesc, dirText]}>{x.desc[lang]}</Text>
          </Card>
        );
      })}
      <Section title={T.tips} />
      {[
        ['🐈‍⬛', 'tail'],
        ['💧', 'waterTip'],
        ['🪶', 'playTip'],
      ].map(([icon, key]) => (
        <Card key={key} style={[styles.tipCard, row]}>
          <Text style={{fontSize: 29}}>{icon}</Text>
          <Text style={[styles.tipText, dirText]}>{T[key]}</Text>
        </Card>
      ))}
      <Text style={[styles.disclaimer, dirText]}>
        ⓘ{' '}
        {lang === 'ar'
          ? 'هذه المعلومات إرشادية ولا تغني عن استشارة الطبيب البيطري.'
          : 'General guidance only. Contact your veterinarian for urgent concerns.'}
      </Text>
      <View style={[row, {gap: 12, marginBottom: 8}]}>
        <Pressable onPress={() => Linking.openURL(SAFETY_SOURCES.aspca)}>
          <Text style={styles.link}>{T.aspcaSource}</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL(SAFETY_SOURCES.vca)}>
          <Text style={styles.link}>{T.vcaSource}</Text>
        </Pressable>
      </View>
    </>
  );
}
