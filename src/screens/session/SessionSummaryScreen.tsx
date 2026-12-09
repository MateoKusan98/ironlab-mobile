import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  Share,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { theme, palette, alpha } from '../../theme';
import { useTranslation } from 'react-i18next';
import { useExerciseName } from '../../hooks/useExerciseName';
import { sessionService, WorkoutSession } from '../../services/session.service';
import { projectSessionPoints } from '../../services/badges.service';
import { aiCoachService, SessionDebrief } from '../../services/ai-coach.service';
import { useBadgeCelebration } from '../../contexts/BadgeCelebrationContext';
import { Moon, Minus, ThumbsUp, Fire, Lightning, Trophy, Check, Sparkle, Copy, ShareNetwork, PencilSimple } from 'phosphor-react-native';
import { LANGUAGES, LANGUAGE_LOCALES, safeLocaleDateString } from '../../i18n';
import { ShareCardModal } from './share/ShareCardModal';
import { isImageShareAvailable } from './share/viewShot';

import { Card, SessionDebriefCard } from '../../components/ui';
import { formatGain, formatWeight, loggedInUnit, unitLabel } from '../../units/weight';
import { useLiftingUnit } from '../../units/useLiftingUnit';
type SummaryRouteProp = RouteProp<RootStackParamList, 'SessionSummary'>;

// ── Post-workout debrief ────────────────────────────────────────────────────
// The backend builds it in two beats: the measurements land within a second of the
// session being saved, the coach's read a few seconds later with the next session.
// So we poll rather than await — and we render the first beat immediately instead of
// making someone who has just finished a two-hour workout watch a spinner.
const DEBRIEF_POLL_MS = 1500;
/** How long we wait for the coach's read before letting the athlete go. */
const DEBRIEF_NOTE_TIMEOUT_MS = 25000;
/** …and how long for anything at all, after which the pipeline has clearly failed. */
const DEBRIEF_FIRST_TIMEOUT_MS = 12000;

/**
 * Polls until the coach's read arrives, the deadline passes, or the caller navigates
 * away. Calls `onUpdate` for every state it sees, so the facts render as soon as they
 * exist rather than at the end. Resolves to whether anything was found.
 */
async function pollDebrief(
  sessionId: string,
  onUpdate: (d: SessionDebrief) => void,
  cancelled: () => boolean,
): Promise<boolean> {
  const startedAt = Date.now();
  let seen = false;
  while (!cancelled()) {
    const elapsed = Date.now() - startedAt;
    // Nothing at all after the first deadline means the pipeline failed; there is no
    // point holding the athlete for the full note timeout on a card that will never
    // come.
    if (elapsed > (seen ? DEBRIEF_NOTE_TIMEOUT_MS : DEBRIEF_FIRST_TIMEOUT_MS)) break;

    try {
      const d = await aiCoachService.getSessionDebrief(sessionId);
      if (cancelled()) return seen;
      if (d?.facts?.length) {
        seen = true;
        onUpdate(d);
        if (d.coachNote) return true;
      }
    } catch {
      // A failed poll is not a failed workout. Keep trying until the deadline.
    }
    await new Promise<void>((r) => { setTimeout(r, DEBRIEF_POLL_MS); });
  }
  return seen;
}

const MOOD_VALUES = ['tired', 'neutral', 'good', 'great', 'elite'] as const;
const MOOD_ICONS: Record<string, React.ReactElement> = {
  tired:   <Moon size={24} weight="fill" color={palette.coolGray[500]} />,
  neutral: <Minus size={24} weight="bold" color={palette.coolGray[400]} />,
  good:    <ThumbsUp size={24} weight="fill" color={palette.brand[500]} />,
  great:   <Fire size={24} weight="fill" color={palette.error[500]} />,
  elite:   <Lightning size={24} weight="fill" color={palette.yellow[500]} />,
};

export const SessionSummaryScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { exName } = useExerciseName();
  const unit = useLiftingUnit();
  const MOODS = MOOD_VALUES.map((v) => ({ icon: MOOD_ICONS[v], value: v, name: t(`session.moods.${v}`) }));
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<SummaryRouteProp>();
  const { sessionId, durationMinutes, prs } = route.params;
  const { refresh: refreshBadges } = useBadgeCelebration();

  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState('good');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [debrief, setDebrief] = useState<SessionDebrief | null>(null);
  // The note may still land after the wait; `generating` alone cannot tell the card
  // "still coming" from "it failed", and a spinner that never resolves is worse than
  // no spinner.
  const [notePending, setNotePending] = useState(false);
  // Polling outlives a navigation away, so it needs an explicit stop signal — a
  // setState on an unmounted screen is a warning today and a leak in a loop.
  const leftScreen = useRef(false);
  useEffect(() => () => { leftScreen.current = true; }, []);
  // Final duration sent to the backend — editable in case the clock ran long
  // (e.g. the workout was left open). Seeded from the active screen's value.
  const [duration, setDuration] = useState(durationMinutes);
  const [editingDuration, setEditingDuration] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  // Fixed for the screen's life: whether this build has the native module at all.
  const [canShareImage] = useState(isImageShareAvailable);
  const [editH, setEditH] = useState('');
  const [editM, setEditM] = useState('');

  // ── Social-media share captions ──────────────────────────────────────────
  type CaptionStyle = 'hype' | 'clean' | 'funny';
  const CAPTION_STYLES: { key: CaptionStyle; label: string }[] = [
    { key: 'hype', label: 'Hype' },
    { key: 'clean', label: 'Clean' },
    { key: 'funny', label: 'Funny' },
  ];
  // The app's current language and its English name (for the AI prompt). The
  // EN ⇄ local toggle only makes sense when the app isn't already in English.
  const localLang = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];
  const showLangToggle = localLang.code !== 'en';
  const aiNameFor = (code: string) => LANGUAGES.find((l) => l.code === code)?.aiName ?? 'English';

  const [captions, setCaptions] = useState<Record<CaptionStyle, string> | null>(null);
  const [captionLoading, setCaptionLoading] = useState(false);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>('hype');
  const [captionLang, setCaptionLang] = useState(i18n.language);
  const [copied, setCopied] = useState(false);

  const generateCaptions = async (langCode: string) => {
    setCaptionLang(langCode);
    setCaptionLoading(true);
    try {
      const result = await aiCoachService.generateShareCaption(sessionId, aiNameFor(langCode), {
        notes: notes.trim() || undefined,
        mood,
      });
      setCaptions(result);
      // Land on the first style that actually came back with text.
      const first = CAPTION_STYLES.map((s) => s.key).find((k) => result[k]?.trim());
      if (first) setCaptionStyle(first);
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setCaptionLoading(false);
    }
  };

  const currentCaption = captions ? captions[captionStyle] ?? '' : '';

  const handleCopyCaption = async () => {
    if (!currentCaption) return;
    await Clipboard.setStringAsync(currentCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleShareCaption = async () => {
    if (!currentCaption) return;
    try {
      await Share.share({ message: currentCaption });
    } catch {
      /* user dismissed the share sheet */
    }
  };

  const openDurationEdit = () => {
    setEditH(String(Math.floor(duration / 60)));
    setEditM(String(duration % 60));
    setEditingDuration(true);
  };

  const saveDurationEdit = () => {
    const h = parseInt(editH, 10) || 0;
    const m = parseInt(editM, 10) || 0;
    const total = h * 60 + m;
    if (total <= 0) {
      Alert.alert('Invalid duration', 'Enter a duration greater than zero.');
      return;
    }
    setDuration(total);
    setEditingDuration(false);
  };

  useEffect(() => {
    sessionService.getSession(sessionId).then((s) => {
      setSession(s);
      setMood(s.mood ?? 'good');
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [sessionId]);

  const getSummaryStats = () => {
    if (!session) return { exercises: 0, totalSets: 0, totalVolume: 0 };
    const exerciseNames = [...new Set(session.sets.map((s) => s.exerciseName))];
    const completedSets = session.sets.filter((s) => s.isCompleted);
    const totalVolume = completedSets.reduce((acc, s) => {
      return acc + ((s.weightUsed ?? 0) * (s.repsCompleted ?? 0));
    }, 0);
    return { exercises: exerciseNames.length, totalSets: completedSets.length, totalVolume };
  };


  const handleSave = async () => {
    setSaving(true);
    try {
      await sessionService.completeSession(sessionId, {
        notes: notes.trim() || undefined,
        mood,
        durationMinutes: duration,
      });
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
      setSaving(false);
      return;
    }
    setSaving(false);
    setGenerating(true);
    setNotePending(true);
    // Run badge refresh and AI call in parallel so the popup is queued and
    // rendered before navigation starts (avoids iOS dropping modals that appear
    // mid-transition).
    await Promise.allSettled([
      refreshBadges(),
      aiCoachService.postSession(sessionId),
    ]);

    // postSession returns as soon as the pipeline is queued server-side (it is
    // deliberately fire-and-forget so a completed workout can never fail on it), so
    // the debrief is polled for rather than awaited.
    const found = await pollDebrief(sessionId, setDebrief, () => leftScreen.current);
    if (leftScreen.current) return;
    setGenerating(false);
    setNotePending(false);
    // Nothing to show — behave exactly as this screen did before the debrief existed.
    // The athlete finished their workout; they do not owe us a wait for a card that
    // is not coming.
    if (!found) navigation.reset({ index: 0, routes: [{ name: 'ClientApp' }] });
  };

  const handleContinue = () => {
    leftScreen.current = true;
    navigation.reset({ index: 0, routes: [{ name: 'ClientApp' }] });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={palette.brand[500]} size="large" style={{ marginTop: 80 }} />
      </SafeAreaView>
    );
  }

  const stats = getSummaryStats();
  const exerciseNames = session ? [...new Set(session.sets.map((s) => s.exerciseName))] : [];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
      >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >

        {/* Header */}
        <View style={styles.trophyBlock}>
          <Trophy size={56} weight="fill" color={palette.brand[400]} style={{ marginBottom: 8 }} />
          <Text style={styles.doneTitle}>{t('sessionSummary.sessionComplete')}</Text>
          <Text style={styles.doneSubtitle}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <TouchableOpacity accessibilityRole="button" style={styles.statCard} onPress={openDurationEdit} activeOpacity={0.7}>
            <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {duration >= 60 ? `${Math.floor(duration / 60)}h ${duration % 60}m` : `${duration}m`}
            </Text>
            <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.duration').toUpperCase()}</Text>
            <PencilSimple size={11} weight="bold" color={palette.gray[500]} style={styles.statEditIcon} />
          </TouchableOpacity>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalSets}</Text>
            <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.totalSets').toUpperCase()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.exercises}</Text>
            <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t('sessionSummary.exercises').toUpperCase()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalVolume > 0 ? `${Math.round(loggedInUnit(stats.totalVolume, unit) / 1000)}k` : '—'}</Text>
            <Text style={styles.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>VOL ({unitLabel(unit)})</Text>
          </View>
        </View>

        {/* Achievement points earned this session */}
        {session && (() => {
          const breakdown = projectSessionPoints(session);
          return (
            <View style={styles.pointsCard}>
              <View style={styles.pointsHeader}>
                <View>
                  <Text style={styles.pointsLabel}>ACHIEVEMENT POINTS</Text>
                  <Text style={styles.pointsSub}>Earned from this workout</Text>
                </View>
                <Text style={styles.pointsValue}>+{breakdown.total}</Text>
              </View>
              <View style={styles.pointsLines}>
                {breakdown.lines.map((line) => (
                  <View key={line.label} style={styles.pointsLineRow}>
                    <View style={styles.pointsLineLeft}>
                      {line.earned ? (
                        <Check size={14} weight="bold" color={palette.brand[400]} />
                      ) : (
                        <View style={styles.pointsDot} />
                      )}
                      <Text style={[styles.pointsLineLabel, !line.earned && styles.pointsLineMuted]}>
                        {line.label}
                      </Text>
                    </View>
                    <Text style={[styles.pointsLinePts, !line.earned && styles.pointsLineMuted]}>
                      +{line.points}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })()}

        {/* PR Recap — true PRs (crossed 1RM) get the gold card; mini PRs
            (rep-count records) get a quieter one below. */}
        {prs && prs.some((pr) => pr.tier === 'pr') && (
          <View style={styles.prCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Trophy size={18} weight="fill" color={palette.brand[400]} /><Text style={styles.prCardTitle}>Personal Records Broken!</Text></View>
            {prs.filter((pr) => pr.tier === 'pr').map((pr, i) => {
              const newE1rm = pr.e1rm ?? pr.value;
              return (
                <View key={i} style={styles.prRow}>
                  <View style={styles.prRowLeft}>
                    <Text style={styles.prExercise}>{exName(pr.exerciseName)}</Text>
                    <Text style={styles.prLabel}>{pr.label}</Text>
                  </View>
                  <View style={styles.prRowRight}>
                    <Text style={styles.prValue}>{formatWeight(newE1rm, unit)}</Text>
                    <Text style={styles.prDelta}>
                      {pr.prevE1rm ? `+${formatGain(newE1rm, pr.prevE1rm, unit)} from ${formatWeight(pr.prevE1rm, unit)}` : 'First ever!'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {prs && prs.some((pr) => pr.tier === 'mini') && (
          <View style={styles.miniPrCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Trophy size={16} weight="regular" color={palette.gray[300]} /><Text style={styles.miniPrCardTitle}>Mini PRs</Text></View>
            {prs.filter((pr) => pr.tier === 'mini').map((pr, i) => (
              <View key={i} style={styles.prRow}>
                <View style={styles.prRowLeft}>
                  <Text style={styles.miniPrExercise}>{exName(pr.exerciseName)}</Text>
                  <Text style={styles.miniPrLabel}>{pr.label}</Text>
                </View>
                <View style={styles.prRowRight}>
                  <Text style={styles.miniPrValue}>{formatWeight(pr.value, unit)}</Text>
                  <Text style={styles.miniPrDelta}>
                    {pr.previous ? `+${formatGain(pr.value, pr.previous, unit)} from ${formatWeight(pr.previous, unit)}` : 'First ever!'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Exercise breakdown */}
        {exerciseNames.length > 0 && (
          <Card style={styles.cardSpacing}>
            <Text style={styles.cardLabel}>{t('sessionSummary.exercises').toUpperCase()}</Text>
            {exerciseNames.map((name) => {
              const exSets = session!.sets.filter((s) => s.exerciseName === name && s.isCompleted);
              const topSet = exSets.reduce((best, s) => {
                const vol = (s.weightUsed ?? 0) * (s.repsCompleted ?? 0);
                const bestVol = (best?.weightUsed ?? 0) * (best?.repsCompleted ?? 0);
                return vol > bestVol ? s : best;
              }, exSets[0]);
              return (
                <View key={name} style={styles.exRow}>
                  <Text style={styles.exName}>{exName(name)}</Text>
                  <Text style={styles.exDetail}>
                    {exSets.length} sets
                    {topSet?.weightUsed ? ` · Top: ${formatWeight(topSet.weightUsed, unit)} × ${topSet.repsCompleted}` : ''}
                    {topSet?.rpe ? ` @ RPE ${topSet.rpe}` : ''}
                  </Text>
                </View>
              );
            })}
          </Card>
        )}

        {/* Post-session mood */}
        <Card style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>HOW WAS THE WORKOUT?</Text>
          <View style={styles.moodRow}>
            {MOODS.map((m) => (
              <TouchableOpacity
                accessibilityRole="button"
                key={m.value}
                style={[styles.moodBtn, mood === m.value && styles.moodBtnActive]}
                onPress={() => setMood(m.value)}
              >
                <View style={styles.moodEmoji}>{m.icon}</View>
                <Text style={[styles.moodName, mood === m.value && styles.moodNameActive]}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Notes */}
        <Card style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>{t('sessionSummary.sessionNotes').toUpperCase()}</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={t('sessionSummary.addNotes')}
            placeholderTextColor={palette.gray[500]}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Card>

        {/* Share to socials */}
        <Card style={styles.cardSpacing}>
          <Text style={styles.cardLabel}>SHARE TO SOCIALS</Text>

          {canShareImage && session?.sessionType === 'strength' && session.sets.some((st) => st.isCompleted) && (
            <TouchableOpacity
              accessibilityRole="button"
              style={[styles.shareGenBtn, styles.shareImageBtn]}
              onPress={() => setShowShareCard(true)}
            >
              <ShareNetwork size={18} weight="bold" color={palette.white} />
              <Text style={styles.shareGenText}>{t('shareCard.open', { defaultValue: 'Share as story image' })}</Text>
            </TouchableOpacity>
          )}

          {!captions && !captionLoading && (
            <>
              <Text style={styles.shareHint}>
                Turn this workout into a ready-to-post caption for TikTok, Instagram & more.
              </Text>
              <TouchableOpacity accessibilityRole="button" style={styles.shareGenBtn} onPress={() => generateCaptions(captionLang)}>
                <Sparkle size={18} weight="fill" color={palette.white} />
                <Text style={styles.shareGenText}>Generate caption</Text>
              </TouchableOpacity>
            </>
          )}

          {captionLoading && (
            <View style={styles.shareLoading}>
              <ActivityIndicator color={palette.brand[400]} />
              <Text style={styles.shareHint}>Writing your caption…</Text>
            </View>
          )}

          {captions && !captionLoading && (
            <>
              {/* Style tabs */}
              <View style={styles.styleTabs}>
                {CAPTION_STYLES.map((s) => {
                  const empty = !captions[s.key]?.trim();
                  return (
                    <TouchableOpacity
                      accessibilityRole="button"
                      key={s.key}
                      disabled={empty}
                      style={[
                        styles.styleTab,
                        captionStyle === s.key && styles.styleTabActive,
                        empty && styles.styleTabDisabled,
                      ]}
                      onPress={() => setCaptionStyle(s.key)}
                    >
                      <Text style={[styles.styleTabText, captionStyle === s.key && styles.styleTabTextActive]}>
                        {s.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.captionBox}>
                <Text style={styles.captionText}>{currentCaption}</Text>
              </View>

              {/* Language toggle (only when app isn't already English) */}
              {showLangToggle && (
                <View style={styles.langToggle}>
                  {[{ code: 'en', label: 'EN' }, { code: localLang.code, label: localLang.label }].map((l) => (
                    <TouchableOpacity
                      accessibilityRole="button"
                      key={l.code}
                      style={[styles.langBtn, captionLang === l.code && styles.langBtnActive]}
                      onPress={() => captionLang !== l.code && generateCaptions(l.code)}
                    >
                      <Text style={[styles.langBtnText, captionLang === l.code && styles.langBtnTextActive]}>
                        {l.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Copy / Share */}
              <View style={styles.shareActions}>
                <TouchableOpacity
                  style={[styles.shareActionBtn, styles.copyBtn]}
                  onPress={handleCopyCaption}
                  accessibilityRole="button"
                  accessibilityLabel={t('a11y.copySummary', { defaultValue: 'Copy session summary' })}
                >
                  {copied ? <Check size={16} weight="bold" color={palette.brand[400]} /> : <Copy size={16} weight="bold" color={palette.gray[200]} />}
                  <Text style={[styles.shareActionText, copied && { color: palette.brand[400] }]}>
                    {copied ? 'Copied!' : 'Copy'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" style={[styles.shareActionBtn, styles.shareSheetBtn]} onPress={handleShareCaption}>
                  <ShareNetwork size={16} weight="bold" color={palette.white} />
                  <Text style={[styles.shareActionText, { color: palette.white }]}>Share</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity accessibilityRole="button" onPress={() => generateCaptions(captionLang)}>
                <Text style={styles.regenLink}>↻ Regenerate</Text>
              </TouchableOpacity>
            </>
          )}
        </Card>

        {/* The coach's read of the session that was just saved. Appears in place,
            below the summary the athlete is already looking at, rather than as a
            modal over it. */}
        {debrief && (
          <SessionDebriefCard
            debrief={debrief}
            notePending={notePending && !debrief.coachNote}
            style={{ marginBottom: 12 }}
          />
        )}

        {/* Save — becomes Continue once the debrief is on screen. The athlete is
            never held by a note that is still being written; leaving early just
            means they read it from the session in their history instead. */}
        <TouchableOpacity
          style={[styles.saveBtn, (saving || (generating && !debrief)) && styles.saveBtnDisabled]}
          onPress={debrief ? handleContinue : handleSave}
          disabled={saving || (generating && !debrief)}
          accessibilityRole="button"
          accessibilityLabel={debrief ? t('common.continue') : t('sessionSummary.done')}
        >
          {saving || (generating && !debrief) ? (
            <View style={styles.saveBtnInner}>
              <ActivityIndicator color={palette.white} size="small" style={{ marginRight: 10 }} />
              <Text style={styles.saveBtnText}>
                {generating ? t('sessionSummary.analyzingSession') : t('common.saving')}
              </Text>
            </View>
          ) : (
            <Text style={styles.saveBtnText}>
              {debrief ? t('common.continue') : t('sessionSummary.done')}
            </Text>
          )}
        </TouchableOpacity>

      </ScrollView>
      </KeyboardAvoidingView>

      {/* Edit duration */}
      <Modal
        visible={editingDuration}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingDuration(false)}
      >
        <TouchableOpacity
          accessibilityRole="button"
          style={durStyles.overlay}
          activeOpacity={1}
          onPress={() => setEditingDuration(false)}
        >
          <Card background={palette.gray[900]} borderColor={palette.gray[700]} padding={20} style={durStyles.cardBox}>
            <Text style={durStyles.title}>Edit duration</Text>
            <Text style={durStyles.subtitle}>
              Set how long the workout actually took.
            </Text>
            <View style={durStyles.inputsRow}>
              <View style={durStyles.inputGroup}>
                <TextInput
                  style={durStyles.input}
                  value={editH}
                  onChangeText={setEditH}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={palette.gray[600]}
                  maxLength={2}
                />
                <Text style={durStyles.unit}>hours</Text>
              </View>
              <View style={durStyles.inputGroup}>
                <TextInput
                  style={durStyles.input}
                  value={editM}
                  onChangeText={setEditM}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={palette.gray[600]}
                  maxLength={2}
                />
                <Text style={durStyles.unit}>min</Text>
              </View>
            </View>
            <View style={durStyles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                style={[durStyles.actionBtn, durStyles.cancelBtn]}
                onPress={() => setEditingDuration(false)}
              >
                <Text style={durStyles.cancelText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                style={[durStyles.actionBtn, durStyles.confirmBtn]}
                onPress={saveDurationEdit}
              >
                <Text style={durStyles.confirmText}>{t('common.save')}</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </TouchableOpacity>
      </Modal>

      {session && (
        <ShareCardModal
          visible={showShareCard}
          onClose={() => setShowShareCard(false)}
          sets={session.sets}
          date={safeLocaleDateString(new Date(`${session.date.slice(0, 10)}T12:00:00`), LANGUAGE_LOCALES[i18n.language] ?? 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
          durationMinutes={duration}
          prs={prs ?? []}
          exName={exName}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { padding: 20, paddingBottom: 40 },

  trophyBlock: { alignItems: 'center', paddingVertical: 28 },
  doneTitle: { fontSize: 26, fontWeight: '800', color: theme.colors.text, marginBottom: 4 },
  doneSubtitle: { fontSize: 14, color: palette.gray[400] },

  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: {
    flex: 1,
    backgroundColor: theme.glass.fill,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: palette.brand[400], marginBottom: 2 },
  // One line, shrinking to fit: four cards share the row and a label must never break mid-word.
  statLabel: { fontSize: 9, fontWeight: '700', color: palette.gray[500], letterSpacing: 0.5 },
  // Corner hint that the duration card is tappable, kept out of the label's width so it never wraps.
  statEditIcon: { position: 'absolute', top: 8, right: 8 },

  pointsCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.brand[600] + '55',
  },
  pointsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  pointsLabel: { fontSize: 11, fontWeight: '700', color: palette.gray[400], letterSpacing: 1 },
  pointsSub: { fontSize: 12, color: palette.gray[500], marginTop: 3 },
  pointsValue: { fontSize: 30, fontWeight: '900', color: palette.brand[400] },
  pointsLines: { gap: 8, borderTopWidth: 1, borderTopColor: palette.gray[700], paddingTop: 12 },
  pointsLineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pointsLineLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pointsDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: palette.gray[600] },
  pointsLineLabel: { fontSize: 13, color: theme.colors.text, fontWeight: '600' },
  pointsLinePts: { fontSize: 13, color: palette.brand[400], fontWeight: '700' },
  pointsLineMuted: { color: palette.gray[600] },

  cardSpacing: { marginBottom: 12 },
  cardLabel: { fontSize: 11, fontWeight: '700', color: palette.gray[400], letterSpacing: 1, marginBottom: 14 },

  exRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: palette.gray[700] },
  exName: { fontSize: 15, fontWeight: '600', color: theme.colors.text },
  exDetail: { fontSize: 12, color: palette.gray[400], marginTop: 2 },

  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: { alignItems: 'center', flex: 1, paddingVertical: 10, borderRadius: 12, marginHorizontal: 2 },
  moodBtnActive: { backgroundColor: palette.brand[600] + '33' },
  moodEmoji: { fontSize: 26, marginBottom: 4 },
  moodName: { fontSize: 10, color: palette.gray[400], fontWeight: '600' },
  moodNameActive: { color: palette.brand[400] },

  notesInput: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: theme.colors.text,
    minHeight: 90,
  },

  // Share to socials
  shareHint: { fontSize: 13, color: palette.gray[400], lineHeight: 18, marginBottom: 14 },
  shareGenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: palette.brand[600],
    borderRadius: 12,
    paddingVertical: 13,
  },
  shareGenText: { fontSize: 15, fontWeight: '700', color: palette.white },
  shareImageBtn: { backgroundColor: theme.glass.fillStrong, marginBottom: 14 },
  shareLoading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  styleTabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  styleTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: theme.glass.fillStrong,
  },
  styleTabActive: { backgroundColor: palette.brand[600] + '33', borderWidth: 1, borderColor: palette.brand[500] },
  styleTabDisabled: { opacity: 0.35 },
  styleTabText: { fontSize: 13, fontWeight: '700', color: palette.gray[300] },
  styleTabTextActive: { color: palette.brand[400] },
  captionBox: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  captionText: { fontSize: 14, lineHeight: 21, color: theme.colors.text },
  langToggle: { flexDirection: 'row', gap: 8, marginBottom: 12, alignSelf: 'flex-start' },
  langBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: theme.glass.fillStrong,
  },
  langBtnActive: { backgroundColor: palette.brand[600] },
  langBtnText: { fontSize: 12, fontWeight: '700', color: palette.gray[300] },
  langBtnTextActive: { color: palette.white },
  shareActions: { flexDirection: 'row', gap: 10 },
  shareActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
  },
  copyBtn: { backgroundColor: theme.glass.fillStrong },
  shareSheetBtn: { backgroundColor: palette.brand[600] },
  shareActionText: { fontSize: 14, fontWeight: '700', color: palette.gray[200] },
  regenLink: { fontSize: 13, fontWeight: '600', color: palette.gray[400], textAlign: 'center', marginTop: 14 },

  prCard: {
    backgroundColor: palette.warning[900] + '50',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.warning[800],
  },
  prCardTitle: { fontSize: 15, fontWeight: '800', color: palette.warning[300], marginBottom: 14 },
  prRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: palette.warning[800] + '60',
  },
  prRowLeft: { flex: 1 },
  prExercise: { fontSize: 14, fontWeight: '700', color: palette.warning[100] },
  prLabel: { fontSize: 11, color: palette.warning[300], marginTop: 2 },
  prRowRight: { alignItems: 'flex-end' },
  prValue: { fontSize: 18, fontWeight: '800', color: palette.warning[300] },
  prDelta: { fontSize: 10, color: palette.warning[400], marginTop: 2 },

  miniPrCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  miniPrCardTitle: { fontSize: 14, fontWeight: '700', color: palette.gray[200], marginBottom: 14 },
  miniPrExercise: { fontSize: 14, fontWeight: '700', color: theme.colors.text },
  miniPrLabel: { fontSize: 11, color: palette.gray[400], marginTop: 2 },
  miniPrValue: { fontSize: 18, fontWeight: '800', color: palette.gray[200] },
  miniPrDelta: { fontSize: 10, color: palette.gray[400], marginTop: 2 },

  saveBtn: {
    backgroundColor: palette.brand[600],
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnInner: { flexDirection: 'row', alignItems: 'center' },
  saveBtnText: { fontSize: 17, fontWeight: '700', color: palette.white },
});

const durStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: alpha(palette.black, 0.7),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  cardBox: { width: '100%', maxWidth: 360 },
  title: { fontSize: 18, fontWeight: '800', color: palette.white, marginBottom: 4 },
  subtitle: { fontSize: 13, color: palette.gray[400], marginBottom: 18 },
  inputsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  inputGroup: { flex: 1, alignItems: 'center' },
  input: {
    backgroundColor: theme.glass.fillStrong,
    borderRadius: 12,
    paddingVertical: 14,
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    width: '100%',
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: 12, color: palette.gray[500], fontWeight: '600', marginTop: 6 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  cancelBtn: { backgroundColor: theme.glass.fillStrong },
  cancelText: { fontSize: 15, fontWeight: '700', color: palette.gray[300] },
  confirmBtn: { backgroundColor: palette.brand[600] },
  confirmText: { fontSize: 15, fontWeight: '700', color: palette.white },
});
