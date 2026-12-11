import React, {ReactNode} from 'react';
import {StyleProp, View, ViewStyle} from 'react-native';
import {styles} from '../styles';

export default function Card({children, style}: {children?: ReactNode; style?: StyleProp<ViewStyle>}) {
  return <View style={[styles.card, style]}>{children}</View>;
}
