import React from 'react';
import {StatusBar, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {styles} from '../styles';

// Shown while saved data is read from storage.
export default function LoadingScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.safe, {paddingTop: insets.top, paddingBottom: insets.bottom}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.loading}>
        <Text style={{fontSize: 48}}>🐾</Text>
        <Text style={styles.heading}>PurrPal</Text>
      </View>
    </View>
  );
}
