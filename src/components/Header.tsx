import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {useLocale} from '../i18n/LocaleContext';
import {styles} from '../styles';

// Screen title with the language switch button.
export default function Header({title, sub}: {title: string; sub?: string}) {
  const {T, dirText, row, switchLang} = useLocale();
  return (
    <View style={[styles.header, row]}>
      <View style={{flex: 1}}>
        <Text style={[styles.eyebrow, dirText]}>{sub || T.yourPal}</Text>
        <Text style={[styles.heading, dirText]}>{title}</Text>
      </View>
      <Pressable accessibilityLabel={T.lang} onPress={switchLang} style={styles.lang}>
        <Text style={styles.langText}>{T.lang}</Text>
      </Pressable>
    </View>
  );
}
