import AsyncStorage from '@react-native-async-storage/async-storage';

// Tracks which generated workout a readiness check was already submitted for.
// Keyed per-user; value pins the plan's `generatedAt` so the readiness step is
// skipped until a NEW workout is generated (e.g. after completing a session).
const readinessAppliedKey = (uid: string) => `readiness:applied:${uid}`;

export type ReadinessMarker = { planAt: string; mood?: string; energyLevel?: number; sleepHours?: string; bodyweight?: string };

export async function readReadinessMarker(uid: string | undefined): Promise<ReadinessMarker | null> {
  if (!uid) return null;
  const raw = await AsyncStorage.getItem(readinessAppliedKey(uid)).catch(() => null);
  return raw ? JSON.parse(raw) : null;
}

export async function writeReadinessMarker(uid: string, marker: ReadinessMarker): Promise<void> {
  await AsyncStorage.setItem(readinessAppliedKey(uid), JSON.stringify(marker)).catch(() => {});
}
