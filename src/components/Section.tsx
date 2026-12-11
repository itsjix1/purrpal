import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {useLocale} from '../i18n/LocaleContext';
import {styles} from '../styles';

// Section title with an optional action link on the opposite side.
export default function Section({
  title,
  right,
  onRight,
}: {
  title: string;
  right?: string;
  onRight?: () => void;
}) {
  const {dirText, row} = useLocale();
  return (
    <View style={[styles.sectionHead, row]}>
      <Text style={[styles.sectionTitle, dirText]}>{title}</Text>
      {right && (
        <Pressable onPress={onRight}>
          <Text style={styles.link}>{right}</Text>
        </Pressable>
      )}
    </View>
  );
}
