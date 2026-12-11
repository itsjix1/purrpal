import React from 'react';
import {Text, View} from 'react-native';
import {styles} from '../styles';

export default function Metric({label, value}: {label: string; value: string}) {
  return (
    <View>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}
