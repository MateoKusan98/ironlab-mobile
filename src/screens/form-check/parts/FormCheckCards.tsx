import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CheckCircle, WarningCircle, XCircle, VideoCamera } from 'phosphor-react-native';
import { AIFormCheckAnalysis, FormCheckRequest } from '../../../services/form-check.service';
import { palette } from '../../../theme';
import { styles } from './formCheck.styles';

const RATING_CONFIG = {
  Good:       { color: palette.success[500], Icon: CheckCircle },
  'Needs Work': { color: palette.warning[500], Icon: WarningCircle },
  Critical:   { color: palette.error[500], Icon: XCircle },
};

const ScoreRing = ({ score }: { score: number }) => {
  const color = score >= 8 ? palette.success[500] : score >= 6 ? palette.warning[500] : palette.error[500];
  return (
    <View style={[styles.scoreRing, { borderColor: color }]}>
      <Text style={[styles.scoreNumber, { color }]}>{score}</Text>
      <Text style={styles.scoreDenom}>/10</Text>
    </View>
  );
};

export const AIResultCard = ({ analysis }: { analysis: AIFormCheckAnalysis }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.resultExercise}>{analysis.exercise}</Text>
          <Text style={styles.resultOverall}>{analysis.overallFeedback}</Text>
        </View>
        <ScoreRing score={analysis.overallScore} />
      </View>

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>{t('formCheck.breakdown')}</Text>
      {analysis.breakdown.map((item) => {
        const cfg = RATING_CONFIG[item.rating] ?? RATING_CONFIG['Needs Work'];
        return (
          <View key={item.category} style={styles.breakdownRow}>
            <cfg.Icon size={18} weight="fill" color={cfg.color} style={{ marginTop: 1 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.breakdownCategory}>{item.category}</Text>
              <Text style={styles.breakdownFeedback}>{item.feedback}</Text>
            </View>
          </View>
        );
      })}

      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>{t('formCheck.keyCorrections')}</Text>
      {analysis.keyCorrections.map((cue, i) => (
        <View key={i} style={styles.cueRow}>
          <View style={styles.cueDot} />
          <Text style={styles.cueText}>{cue}</Text>
        </View>
      ))}

      {analysis.drills.length > 0 && (
        <>
          <View style={styles.divider} />
          <Text style={styles.sectionLabel}>{t('formCheck.recommendedDrills')}</Text>
          {analysis.drills.map((d, i) => (
            <View key={i} style={styles.cueRow}>
              <View style={[styles.cueDot, { backgroundColor: palette.brand[400] }]} />
              <Text style={styles.cueText}>{d}</Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
};

export const CoachRequestCard = ({ req }: { req: FormCheckRequest }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.coachCard}>
      <View style={styles.coachCardHeader}>
        <Text style={styles.coachCardExercise}>{req.exerciseName}</Text>
        <View style={[styles.statusBadge, req.status === 'reviewed' ? styles.statusReviewed : styles.statusPending]}>
          <Text style={styles.statusText}>{req.status === 'reviewed' ? t('formCheck.reviewed') : t('formCheck.pending')}</Text>
        </View>
      </View>
      {req.userNotes && <Text style={styles.coachCardNotes}>"{req.userNotes}"</Text>}
      <Text style={styles.coachCardDate}>{new Date(req.createdAt).toLocaleDateString()}</Text>
      {req.coachResponse && (
        <View style={styles.coachResponseBox}>
          <Text style={styles.coachResponseLabel}>{t('formCheck.coachFeedback')}</Text>
          <Text style={styles.coachResponseText}>{req.coachResponse}</Text>
        </View>
      )}
    </View>
  );
};

// Shown on the AI tab when one of the three competition lifts is selected —
// a quick nudge on the camera angle that lets the AI grade most accurately.
export const CameraAngleTip = ({ family }: { family: 'squat' | 'bench' | 'deadlift' }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.tipCard}>
      <View style={styles.tipHeader}>
        <VideoCamera size={18} weight="fill" color={palette.brand[400]} />
        <Text style={styles.tipTitle}>{t('formCheck.cameraTipTitle')}</Text>
      </View>
      <Text style={styles.tipBody}>{t(`formCheck.cameraTip_${family}`)}</Text>
    </View>
  );
};
