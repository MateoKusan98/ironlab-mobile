import { useState } from 'react';
import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useAuthStore } from '../../../stores/auth.store';
import { usersService } from '../../../services/users.service';
import { localDateStr } from '../../../utils/localDate';

/** Write the full account export to a dated text file and hand it to the share sheet. */
export function useDataExport() {
  const user = useAuthStore((s) => s.user);
  const [exporting, setExporting] = useState(false);

  const exportData = async () => {
    setExporting(true);
    try {
      const text = await usersService.exportData();
      const date = localDateStr();
      const name = (user?.name ?? 'user').replace(/\s+/g, '-').toLowerCase();
      const filename = `ironlab-export-${name}-${date}.txt`;
      const path = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(path, text, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, { mimeType: 'text/plain', dialogTitle: 'Export your IronLab data' });
      } else {
        Alert.alert('Exported', `File saved to: ${path}`);
      }
    } catch {
      Alert.alert('Export failed', 'Could not export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return { exporting, exportData };
}
