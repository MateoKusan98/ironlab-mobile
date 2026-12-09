import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'phosphor-react-native';
import type { AdminUserEntry } from '../../../services/ai-coach.service';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { palette, theme } from '../../../theme';

type Props = {
  visible: boolean;
  users: AdminUserEntry[];
  onClose: () => void;
  onSelect: (user: AdminUserEntry) => void;
};

/** Searchable list of every user, by name or email. The search resets on each pick. */
export function UserPickerModal({ visible, users, onClose, onSelect }: Props) {
  const [userSearch, setUserSearch] = useState('');
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()),
  );
  const selectUser = (u: AdminUserEntry) => {
    setUserSearch('');
    onSelect(u);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top', 'bottom']}>
        <View style={picker.header}>
          <Text style={picker.title}>Select User</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityRole="button" accessibilityLabel="Close">
            <InlineIcon icon={X} style={picker.close} />
          </TouchableOpacity>
        </View>
        <View style={{ padding: 12 }}>
          <TextInput
            style={picker.search}
            placeholder="Search by name or email..."
            placeholderTextColor={palette.gray[500]}
            value={userSearch}
            onChangeText={setUserSearch}
            autoFocus
          />
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 40 }}>
          {filteredUsers.map((u) => (
            <TouchableOpacity accessibilityRole="button" key={u.id} style={picker.item} onPress={() => selectUser(u)}>
              <View style={{ flex: 1 }}>
                <Text style={picker.name}>{u.name}</Text>
                <Text style={picker.email}>{u.email} · {u.role} · {u.totalSessions} sessions</Text>
              </View>
              {!u.hasAIProfile && <Text style={picker.noProfile}>no AI profile</Text>}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const picker = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  title:  { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  close:  { fontSize: 22, color: palette.gray[400] },
  search: {
    backgroundColor: theme.glass.fillStrong, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10,
    color: theme.colors.text, fontSize: 14, borderWidth: 1, borderColor: theme.glass.border,
  },
  item:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.gray[800] },
  name:       { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  email:      { fontSize: 12, color: palette.gray[500], marginTop: 2 },
  noProfile:  { fontSize: 10, color: palette.error[400], backgroundColor: palette.error[900] + '44', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
