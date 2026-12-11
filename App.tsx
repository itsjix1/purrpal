import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StatusBar, View} from 'react-native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import EditorModal from './src/components/EditorModal';
import LoadingScreen from './src/components/LoadingScreen';
import TabBar from './src/components/TabBar';
import {useAppData} from './src/hooks/useAppData';
import {useEditorModal} from './src/hooks/useEditorModal';
import {getCopy} from './src/i18n';
import {LocaleProvider} from './src/i18n/LocaleContext';
import {getActiveCat} from './src/lib/care';
import {pickCatPhoto} from './src/lib/photo';
import {Tab} from './src/model';
import CatScreen from './src/screens/CatScreen';
import RoutinesScreen from './src/screens/RoutinesScreen';
import SafetyScreen from './src/screens/SafetyScreen';
import TodayScreen from './src/screens/TodayScreen';
import {styles} from './src/styles';

function PurrPalApp() {
  const {data, setData, ready, set} = useAppData();
  const [tab, setTab] = useState<Tab>('today');
  // Screen filters live here so they survive tab and language switches.
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState(false);
  const [logDays, setLogDays] = useState(0);
  const insets = useSafeAreaInsets();

  const lang = data.lang;
  const T = getCopy(lang);
  const cat = getActiveCat(data);
  const editor = useEditorModal({data, cat, lang, T, set});

  const switchLang = () => set({lang: lang === 'en' ? 'ar' : 'en'});
  const pickPhoto = async () => {
    const uri = await pickCatPhoto();
    if (uri && cat) set({cats: data.cats.map((c) => (c.id === cat.id ? {...c, avatar: uri} : c))});
  };

  if (!ready) return <LoadingScreen />;

  const screen =
    tab === 'today' ? (
      <TodayScreen data={data} cat={cat} set={set} />
    ) : tab === 'cat' ? (
      <CatScreen
        data={data}
        cat={cat}
        set={set}
        setData={setData}
        logDays={logDays}
        setLogDays={setLogDays}
        openModal={editor.openModal}
        openWeightModal={editor.openWeightModal}
        pickPhoto={pickPhoto}
      />
    ) : tab === 'routines' ? (
      <RoutinesScreen
        data={data}
        set={set}
        setData={setData}
        month={month}
        setMonth={setMonth}
        openModal={editor.openModal}
      />
    ) : (
      <SafetyScreen filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} />
    );

  return (
    <LocaleProvider lang={lang} switchLang={switchLang}>
      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.safe, {paddingTop: insets.top}]}>
          <StatusBar barStyle="dark-content" />
          <View style={{flex: 1}}>
            <ScrollView
              key={lang}
              style={{flex: 1}}
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>
              {screen}
              <View style={{height: 20}} />
            </ScrollView>
            <TabBar tab={tab} onChange={setTab} bottomInset={insets.bottom} />
          </View>
          <EditorModal editor={editor} onPickPhoto={pickPhoto} />
        </View>
      </KeyboardAvoidingView>
    </LocaleProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PurrPalApp />
    </SafeAreaProvider>
  );
}
