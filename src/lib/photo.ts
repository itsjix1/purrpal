import {Alert} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// Asks for photo access and lets the user pick a square image. Returns its URI, or null.
export async function pickCatPhoto() {
  const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!p.granted) {
    Alert.alert('Permission needed', 'Allow photo access to choose a cat picture.');
    return null;
  }
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  return r.canceled ? null : r.assets[0].uri;
}
