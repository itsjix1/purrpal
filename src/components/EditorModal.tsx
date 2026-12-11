import React from 'react';
import {
  KeyboardAvoidingView,
  KeyboardTypeOptions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type {EditorModalState} from '../hooks/useEditorModal';
import {useLocale} from '../i18n/LocaleContext';
import {colors as C} from '../theme';
import {styles, weightStyles} from '../styles';
import Pill from './Pill';

type Props = {editor: EditorModalState; onPickPhoto: () => void};

// Bottom sheet with the add/edit form for the current editor mode.
export default function EditorModal({editor, onPickPhoto}: Props) {
  const {lang, T, dirText, row} = useLocale();
  const {modal, editing, fields, setFields, formError, saveForm, close, cancel} = editor;

  const modalTitle =
    modal === 'routine'
      ? editing
        ? T.edit
        : T.addRoutine
      : modal === 'cat'
        ? editing
          ? T.editCat
          : T.addCat
        : modal === 'health'
          ? T.addHealth
          : modal === 'weight'
            ? editing
              ? T.editWeight
              : T.addWeight
            : T.addLog;

  // A plain function (not a component) so inputs keep focus while typing.
  const field = (key: string, placeholder: string, options?: {keyboardType?: KeyboardTypeOptions}) => (
    <TextInput
      key={key}
      value={fields[key] || ''}
      onChangeText={(v) => setFields((f) => ({...f, [key]: v}))}
      placeholder={placeholder}
      placeholderTextColor={C.muted}
      keyboardType={options?.keyboardType}
      style={[styles.input, dirText]}
    />
  );

  return (
    <Modal visible={!!modal} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <View style={[row, {alignItems: 'center', marginBottom: 16}]}>
              <Text style={[styles.sectionTitle, {flex: 1}, dirText]}>{modalTitle}</Text>
              <Pressable onPress={close}>
                <Text style={{fontSize: 24, color: C.muted}}>×</Text>
              </Pressable>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              contentContainerStyle={{flexGrow: 1}}>
              {modal === 'routine' && (
                <>
                  {field('title', T.item)}
                  {field('titleAr', lang === 'ar' ? 'الاسم بالعربية' : 'Arabic name (optional)')}
                  <View style={[row, {gap: 8}]}>
                    <Pill
                      text={T.daily}
                      active={fields.cadence !== 'weekly'}
                      onPress={() => setFields((f) => ({...f, cadence: 'daily'}))}
                    />
                    <Pill
                      text={T.weekly}
                      active={fields.cadence === 'weekly'}
                      onPress={() => setFields((f) => ({...f, cadence: 'weekly'}))}
                    />
                  </View>
                </>
              )}
              {modal === 'cat' && (
                <>
                  {field('name', T.catName)}
                  {field('breed', T.breed)}
                  {field('ageYears', T.age + ' (' + T.years + ')', {keyboardType: 'number-pad'})}
                  {field('weight', T.weight + ' (' + T.kg + ')', {keyboardType: 'decimal-pad'})}
                  <View style={[styles.switchRow, row]}>
                    <Text style={[styles.itemTitle, {flex: 1}, dirText]}>{T.neutered}</Text>
                    <Switch
                      value={fields.neutered === 'true'}
                      onValueChange={(v) => setFields((f) => ({...f, neutered: String(v)}))}
                      trackColor={{true: C.mint}}
                    />
                  </View>
                  <Pressable onPress={onPickPhoto} style={styles.photoButton}>
                    <Text style={[styles.link, dirText]}>📷 {T.choosePhoto}</Text>
                  </Pressable>
                </>
              )}
              {modal === 'health' && (
                <>
                  {field('title', T.item)}
                  {field('titleAr', T.itemArabic)}
                  {field('due', T.date)}
                  <View style={[row, {gap: 8}]}>
                    <Pill
                      text={T.vaccines}
                      active={fields.kind !== 'prevention'}
                      onPress={() => setFields((f) => ({...f, kind: 'vaccine'}))}
                    />
                    <Pill
                      text={T.upcoming}
                      active={fields.kind === 'prevention'}
                      onPress={() => setFields((f) => ({...f, kind: 'prevention'}))}
                    />
                  </View>
                </>
              )}
              {modal === 'log' && (
                <>
                  <View style={[row, {gap: 6, marginBottom: 10}]}>
                    {['symptom', 'vet', 'behavior'].map((k) => (
                      <Pill
                        key={k}
                        text={T[k]}
                        active={(fields.kind || 'symptom') === k}
                        onPress={() => setFields((f) => ({...f, kind: k, note: ''}))}
                      />
                    ))}
                  </View>
                  {field('note', T.noteLabel)}
                </>
              )}
              {modal === 'weight' &&
                field('weight', T.weight + ' (' + T.kg + ')', {keyboardType: 'decimal-pad'})}
              {!!formError && (
                <Text accessibilityRole="alert" style={[weightStyles.validationError, dirText]}>
                  {formError}
                </Text>
              )}
              <View style={[row, {gap: 10, marginTop: 18}]}>
                <Pressable
                  onPress={cancel}
                  style={[
                    styles.modalButton,
                    {backgroundColor: C.paper, borderWidth: 1, borderColor: C.border},
                  ]}>
                  <Text style={styles.modalButtonText}>{T.cancel}</Text>
                </Pressable>
                <Pressable onPress={saveForm} style={[styles.modalButton, {backgroundColor: C.coral}]}>
                  <Text style={[styles.modalButtonText, {color: C.white}]}>{T.save}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
