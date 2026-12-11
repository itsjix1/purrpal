import React from 'react';
import {Pressable, Text} from 'react-native';
import {colors as C} from '../theme';
import {styles} from '../styles';

type Props = {text: string; active?: boolean; onPress?: () => void; color?: string};

export default function Pill({text, active, onPress, color = C.coralPale}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        {backgroundColor: active ? color : C.paper, borderColor: active ? color : C.border},
      ]}>
      <Text style={[styles.pillText, {color: active ? C.ink : C.muted}]}>{text}</Text>
    </Pressable>
  );
}
