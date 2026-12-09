import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'phosphor-react-native';
import { FormValue, FormValues, asStringList, asText } from '@shared';
import { adminAiService } from '../../../services/ai-coach.service';
import { KeyboardAwareScreen } from '../../../components/ui';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { palette, theme } from '../../../theme';
import { apiErrorMessage } from '../../../utils/apiError';
import { WEEKDAYS } from './aiLab.constants';
import { FieldSpec, formToPayload, groupProfileFields, profileToForm } from './profileFields';

type FieldInputProps = {
  field: FieldSpec;
  value: FormValue;
  set: (key: string, value: FormValue) => void;
  toggleArrayValue: (key: string, value: string) => void;
};

/** The editor for one profile field, picked by its type. */
function ProfileFieldInput({ field: f, value, set, toggleArrayValue }: FieldInputProps) {
  return (
    <View style={edit.field}>
      <View style={edit.fieldLabelRow}>
        <Text style={edit.fieldLabel}>{f.label}</Text>
        {f.hint && <Text style={edit.fieldHint}>{f.hint}</Text>}
      </View>
      {f.type === 'bool' && (
        <Switch
          value={!!value}
          onValueChange={(v) => set(f.key, v)}
          trackColor={{ false: palette.gray[700], true: palette.brand[600] }}
          thumbColor={palette.white}
        />
      )}
      {f.type === 'enum' && (
        <View style={edit.chipRow}>
          {f.options!.map((opt) => {
            const active = value === opt;
            return (
              <TouchableOpacity
                key={opt}
                style={[edit.chip, active && edit.chipActive]}
                onPress={() => set(f.key, active ? '' : opt)}
                accessibilityRole="radio"
                accessibilityLabel={opt}
                accessibilityState={{ checked: active }}
              >
                <Text style={[edit.chipText, active && edit.chipTextActive]}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      {f.type === 'days' && (
        <View style={edit.chipRow}>
          {WEEKDAYS.map((d) => {
            const active = asStringList(value).includes(d);
            return (
              <TouchableOpacity
                key={d}
                style={[edit.chip, active && edit.chipActive]}
                onPress={() => toggleArrayValue(f.key, d)}
                accessibilityRole="checkbox"
                accessibilityLabel={d}
                accessibilityState={{ checked: active }}
              >
                <Text style={[edit.chipText, active && edit.chipTextActive]}>{d.slice(0, 3)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      {(f.type === 'text' || f.type === 'multiline' || f.type === 'number' || f.type === 'csv') && (
        <TextInput
          style={[edit.input, f.type === 'multiline' && edit.inputMultiline]}
          value={f.type === 'csv' ? asStringList(value).join(', ') : asText(value)}
          onChangeText={(txt) =>
            f.type === 'csv'
              ? set(f.key, txt.split(',').map((s) => s.trim()).filter(Boolean))
              : set(f.key, txt)
          }
          multiline={f.type === 'multiline'}
          keyboardType={f.type === 'number' ? 'decimal-pad' : 'default'}
          placeholder={f.type === 'number' ? '—' : ''}
          placeholderTextColor={palette.gray[600]}
        />
      )}
    </View>
  );
}

/** Lets an admin fix bad onboarding input; the next plan is built from the saved values. */
export function ProfileEditModal({
  visible, onClose, userId, onSaved,
}: { visible: boolean; onClose: () => void; userId: string; onSaved: () => void }) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [form, setForm] = useState<FormValues>({});

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    adminAiService.getProfile(userId)
      .then((p) => { setHasProfile(p != null); setForm(profileToForm(p)); })
      .catch(() => Alert.alert('Error', 'Could not load profile'))
      .finally(() => setLoading(false));
  }, [visible, userId]);

  const set = (key: string, value: FormValue) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleArrayValue = (key: string, value: string) =>
    setForm((prev) => {
      const arr: string[] = Array.isArray(prev[key]) ? prev[key] : [];
      return { ...prev, [key]: arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value] };
    });

  const save = async () => {
    setSaving(true);
    try {
      await adminAiService.saveProfile(userId, formToPayload(form));
      Alert.alert('Saved', 'Profile updated. The next plan will use the new context.');
      onSaved();
      onClose();
    } catch (e: unknown) {
      Alert.alert('Error', apiErrorMessage(e, 'Could not save profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={edit.screen} edges={['top', 'bottom']}>
        <View style={edit.header}>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityRole="button" accessibilityLabel="Close">
            <InlineIcon icon={X} style={edit.close} />
          </TouchableOpacity>
          <Text style={edit.title}>Edit AI Profile</Text>
          <TouchableOpacity accessibilityRole="button" onPress={save} disabled={saving || loading}>
            {saving
              ? <ActivityIndicator size="small" color={palette.brand[400]} />
              : <Text style={[edit.save, (loading) && { opacity: 0.4 }]}>Save</Text>}
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator color={palette.brand[400]} style={edit.loading} />
        ) : (
          <KeyboardAwareScreen contentContainerStyle={edit.content}>
            {!hasProfile && (
              <Text style={edit.notice}>No AI profile exists yet — saving will create one.</Text>
            )}
            {groupProfileFields().map((g) => (
              <View key={g.name} style={edit.group}>
                <Text style={edit.groupTitle}>{g.name}</Text>
                {g.fields.map((f) => (
                  <ProfileFieldInput key={f.key} field={f} value={form[f.key]} set={set} toggleArrayValue={toggleArrayValue} />
                ))}
              </View>
            ))}
          </KeyboardAwareScreen>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const edit = StyleSheet.create({
  screen:  { flex: 1, backgroundColor: theme.colors.background },
  loading: { marginTop: 40 },
  content: { padding: 16, paddingBottom: 60 },
  header:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  title:   { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  close:   { fontSize: 22, color: palette.gray[400] },
  save:    { fontSize: 15, fontWeight: '700', color: palette.brand[400] },
  notice:  { fontSize: 12, color: palette.warning[400], marginBottom: 14, lineHeight: 17 },
  group:      { marginBottom: 18 },
  groupTitle: { fontSize: 11, fontWeight: '700', color: palette.brand[400], textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
  field:         { marginBottom: 12 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
  fieldLabel:    { fontSize: 12, fontWeight: '600', color: palette.gray[300] },
  fieldHint:     { fontSize: 10, color: palette.gray[600], fontStyle: 'italic' },
  input: {
    backgroundColor: theme.glass.fillStrong, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9,
    color: theme.colors.text, fontSize: 14, borderWidth: 1, borderColor: theme.glass.border,
  },
  inputMultiline: { minHeight: 64, textAlignVertical: 'top' },
  chipRow:     { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:        { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: palette.gray[700], backgroundColor: palette.gray[900] },
  chipActive:  { borderColor: palette.brand[500], backgroundColor: palette.brand[600] + '33' },
  chipText:    { fontSize: 12, color: palette.gray[400] },
  chipTextActive: { color: palette.brand[300], fontWeight: '700' },
});
