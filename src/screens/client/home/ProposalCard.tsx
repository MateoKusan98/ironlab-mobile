import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Lightbulb } from 'phosphor-react-native';
import { proposalsService, AIProposal } from '../../../services/proposals.service';
import { theme, palette } from '../../../theme';

/** A pending coach suggestion the athlete accepts or declines; either answer resolves it. */
export const ProposalCard: React.FC<{ proposal: AIProposal; onResolved: () => void }> = ({ proposal, onResolved }) => {
  const { t } = useTranslation();
  const [answering, setAnswering] = useState(false);

  const answer = async (send: (id: string) => Promise<unknown>) => {
    setAnswering(true);
    try {
      await send(proposal.id);
      onResolved();
    } finally {
      setAnswering(false);
    }
  };

  return (
    <View style={styles.proposalCard}>
      <View style={styles.proposalHeader}>
        <Lightbulb size={22} weight="fill" color={palette.brand[400]} style={styles.headerIcon} />
        <View style={styles.proposalHeaderText}>
          <Text style={styles.proposalLabel}>{t('home.coachSuggestion')}</Text>
          <Text style={styles.proposalTitle}>{proposal.title}</Text>
        </View>
      </View>
      <Text style={styles.proposalReasoning}>{proposal.reasoning}</Text>
      <View style={styles.proposalActions}>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.proposalBtn, styles.proposalBtnDecline]}
          onPress={() => answer((id) => proposalsService.decline(id))}
          disabled={answering}
        >
          <Text style={styles.proposalBtnDeclineText}>{t('home.notForMe')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.proposalBtn, styles.proposalBtnAccept]}
          onPress={() => answer((id) => proposalsService.accept(id))}
          disabled={answering}
        >
          {answering
            ? <ActivityIndicator color={palette.white} size="small" />
            : <Text style={styles.proposalBtnAcceptText}>{t('home.soundsGood')}</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  proposalCard: {
    backgroundColor: theme.glass.fill,
    borderRadius: theme.card.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  proposalHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  headerIcon: { marginTop: 2 },
  proposalHeaderText: { flex: 1 },
  proposalLabel: { fontSize: 10, fontWeight: '800', color: palette.brand[400], letterSpacing: 1, marginBottom: 3 },
  proposalTitle: { fontSize: 15, fontWeight: '700', color: palette.white },
  proposalReasoning: { fontSize: 13, color: palette.gray[300], lineHeight: 19, marginBottom: 14 },
  proposalActions: { flexDirection: 'row', gap: 10 },
  proposalBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  proposalBtnDecline: { backgroundColor: theme.glass.fillStrong, borderWidth: 1, borderColor: theme.glass.border },
  proposalBtnAccept: { backgroundColor: palette.brand[600] },
  proposalBtnDeclineText: { fontSize: 13, fontWeight: '700', color: palette.gray[300] },
  proposalBtnAcceptText: { fontSize: 13, fontWeight: '700', color: palette.white },
});
