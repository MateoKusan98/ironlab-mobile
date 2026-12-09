import React, { useCallback, useState } from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { devTimeService, DevTimeStatus } from '../../../services/dev-time.service';
import { palette } from '../../../theme';

/** Dev builds only: shows the server's virtual date, long-press resets it to real time. */
export const DevTimeBanner: React.FC<{ onReset: () => void }> = ({ onReset }) => {
  const [devTime, setDevTime] = useState<DevTimeStatus | null>(null);

  const loadDevTime = useCallback(async () => {
    // Dev builds only. The endpoint is ForbiddenException-guarded on a production
    // NODE_ENV, so in a release build this fired on every resume purely to be 403'd
    // and logged — 604 rows in client_error_logs by 2026-09-14, the noisiest entry
    // in the table and squarely in the way of reading real auth failures.
    if (!__DEV__) return;
    try {
      const status = await devTimeService.getStatus();
      setDevTime(status.virtual ? status : null);
    } catch {
      setDevTime(null);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadDevTime(); }, [loadDevTime]));

  const reset = async () => {
    try {
      await devTimeService.reset();
      setDevTime(null);
      onReset();
    } catch {}
  };

  if (!devTime) return null;
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.banner} onLongPress={reset} activeOpacity={0.7}>
      <Text style={styles.bannerText}>
        DEV · {new Date(devTime.currentDate).toDateString()} · Long-press to reset
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    backgroundColor: palette.violet[600],
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  bannerText: {
    color: palette.white,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
