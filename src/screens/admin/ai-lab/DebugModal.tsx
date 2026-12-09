import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'phosphor-react-native';
import { adminAiService } from '../../../services/ai-coach.service';
import { palette, theme } from '../../../theme';
import { InlineIcon } from '../../../components/ui/InlineIcon';

/** The exact system prompt and context layers the next plan generation will send. */
export function DebugModal({
  visible, onClose, userId,
}: { visible: boolean; onClose: () => void; userId: string }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ systemPrompt: string; userMessage: string; layers: Record<string, string | null> } | null>(null);
  const [tab, setTab] = useState<'system' | 'user' | 'layers'>('layers');

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    adminAiService.getDebugPrompt(userId)
      .then(setData)
      .catch(() => Alert.alert('Error', 'Could not fetch debug prompt'))
      .finally(() => setLoading(false));
  }, [visible, userId]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top', 'bottom']}>
        <View style={debug.header}>
          <Text style={debug.title}>Debug Prompt</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityRole="button" accessibilityLabel="Close">
            <InlineIcon icon={X} style={debug.close} />
          </TouchableOpacity>
        </View>
        <View style={debug.tabs}>
          {(['layers', 'system', 'user'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[debug.tab, tab === t && debug.tabActive]}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityLabel={t}
              accessibilityState={{ selected: tab === t }}
            >
              <Text style={[debug.tabText, tab === t && debug.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {loading
          ? <ActivityIndicator color={palette.brand[400]} style={{ marginTop: 40 }} />
          : (
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              {tab === 'layers' && data && Object.entries(data.layers).map(([k, v]) => (
                <View key={k} style={debug.layer}>
                  <Text style={debug.layerKey}>{k}</Text>
                  <Text style={debug.layerVal}>{v ?? '(empty)'}</Text>
                </View>
              ))}
              {tab === 'system' && data && (
                <Text style={debug.code}>{data.systemPrompt}</Text>
              )}
              {tab === 'user' && data && (
                <Text style={debug.code}>{data.userMessage}</Text>
              )}
            </ScrollView>
          )}
      </SafeAreaView>
    </Modal>
  );
}

const debug = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  title:  { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  close:  { fontSize: 22, color: palette.gray[400] },
  tabs:   { flexDirection: 'row', paddingHorizontal: 16, gap: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  tab:    { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: palette.gray[900], borderWidth: 1, borderColor: palette.gray[700] },
  tabActive: { backgroundColor: palette.brand[600] + '33', borderColor: palette.brand[500] },
  tabText: { fontSize: 12, color: palette.gray[400] },
  tabTextActive: { color: palette.brand[300], fontWeight: '600' },
  layer:  { marginBottom: 14, backgroundColor: palette.gray[900], borderRadius: 8, padding: 12, borderWidth: 1, borderColor: palette.gray[800] },
  layerKey: { fontSize: 11, fontWeight: '700', color: palette.brand[400], marginBottom: 6, textTransform: 'uppercase' },
  layerVal: { fontSize: 12, color: palette.gray[300], fontFamily: 'monospace', lineHeight: 18 },
  code: { fontSize: 11, color: palette.gray[300], fontFamily: 'monospace', lineHeight: 17 },
});
