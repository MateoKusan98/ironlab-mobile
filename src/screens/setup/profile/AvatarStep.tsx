import React from 'react';
import { View, Text, TouchableOpacity, Image, Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import { X, User as UserIcon } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { Button } from '../../../components/ui/Button';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { WizardTopNav } from './WizardTopNav';
import type { AvatarUpload } from './useAvatarUpload';
import { styles } from './profileSetup.styles';

type Props = { upload: AvatarUpload; onBack: () => void; onSkip: () => void };

const UploadingAvatar: React.FC<{ upload: AvatarUpload }> = ({ upload }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.uploadProgressContainer}>
      <View style={styles.progressRingBase}>
        <View style={styles.avatarCircleBorder}>
          {upload.avatar && <Image source={{ uri: upload.avatar }} style={styles.avatarImageLarge} />}
        </View>
        <Animated.View style={[styles.progressOverlay, { transform: [{ rotate: upload.spinRotation }] }]} />
      </View>
      <Text style={styles.titleBig}>{t('setup.uploadingImage')}</Text>
      {/* Empty until the first progress event: some transports report no
          Content-Length, and a stuck "0%" reads worse than no number. */}
      <Text style={styles.fileName}>{upload.uploadPercent > 0 ? `${upload.uploadPercent}%` : ''}</Text>
    </View>
  );
};

const AvatarChoice: React.FC<{ onPick: () => void; onSkip: () => void }> = ({ onPick, onSkip }) => {
  const { t } = useTranslation();
  return (
    <>
      <Text style={styles.titleBig}>{t('setup.setupAvatar')}</Text>
      <View style={styles.avatarPlaceholderContainer}>
        <View style={styles.avatarPlaceholder}>
          <UserIcon size={40} color={palette.brand[500]} weight="duotone" />
        </View>
      </View>
      <View style={styles.avatarActions}>
        <Button label={t('setup.uploadImage')} onPress={onPick} variant="solid" color="brand" size="lg" />
        <Button
          label={t('setup.choosePremadeAvatar')}
          onPress={onSkip}
          variant="outline"
          color="brand"
          size="lg"
          style={styles.outlineBrand}
        />
      </View>
      <TouchableOpacity accessibilityRole="button" style={styles.skipWrapper} onPress={onSkip}>
        <InlineIcon icon={X} style={styles.skipIcon} />
        <Text style={styles.skipLinkText}>{t('setup.skipStep')}</Text>
      </TouchableOpacity>
    </>
  );
};

export const AvatarStep: React.FC<Props> = ({ upload, onBack, onSkip }) => (
  <View style={styles.container}>
    <WizardTopNav step="Avatar" onBack={onBack} onSkip={onSkip} />
    <View style={styles.stepContent}>
      {upload.isUploading ? <UploadingAvatar upload={upload} /> : <AvatarChoice onPick={upload.pickImage} onSkip={onSkip} />}
    </View>
  </View>
);
