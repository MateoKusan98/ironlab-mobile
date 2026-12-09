import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, palette, alpha } from '../../theme';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { InlineIcon, IconText } from '../../components/ui/InlineIcon';
import { Camera, Check, GearSix, Barcode } from 'phosphor-react-native';

const ChecklistItem: React.FC<{ label: string; value: string; isComplete: boolean }> = ({ 
  label, 
  value, 
  isComplete 
}) => (
  <View style={styles.checkItem}>
    <Text style={styles.checkLabel}>{label}</Text>
    <View style={styles.checkRight}>
      <Text style={styles.checkValue}>{value}</Text>
      <View style={[styles.checkDot, isComplete && styles.checkDotComplete]}>
        {isComplete && <InlineIcon icon={Check} style={styles.checkIcon} />}
      </View>
    </View>
  </View>
);

export const FoodScanOnboardingScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isReady, setIsReady] = useState(false);
  const { t } = useTranslation();

  // Simulate hardware checks
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.iconContainer}>
            <View style={styles.iconBack}>
                <InlineIcon icon={GearSix} style={styles.brainIcon} />
            </View>
        </View>

        <Text style={styles.title}>{t('foodScan.title')}</Text>
        <Text style={styles.subtitle}>{t('foodScan.subtitle')}</Text>

        <View style={styles.checklist}>
            <ChecklistItem label={t('foodScan.cameraQuality')} value="720p" isComplete={isReady} />
            <ChecklistItem label={t('foodScan.internetSpeed')} value="10mbps" isComplete={isReady} />
            <ChecklistItem label={t('foodScan.wellLitRoom')} value={t('common.yes')} isComplete={isReady} />
        </View>

        <View style={styles.footer}>
            <TouchableOpacity
                accessibilityRole="button"
                style={[styles.scanBtn, !isReady && styles.scanBtnDisabled]}
                onPress={() => navigation.navigate('MealScan')}
                disabled={!isReady}
            >
                <Text style={styles.scanBtnText}>{t('foodScan.title')}</Text>
                <InlineIcon icon={Camera} style={styles.uploadIcon} />
            </TouchableOpacity>

            <TouchableOpacity
                accessibilityRole="button"
                style={[styles.barcodeBtn, !isReady && styles.scanBtnDisabled]}
                onPress={() => navigation.navigate('BarcodeScanner')}
                disabled={!isReady}
            >
                <IconText icon={Barcode} style={styles.barcodeBtnText}>{t('foodScan.scanBarcode')}</IconText>
            </TouchableOpacity>

            <TouchableOpacity
                accessibilityRole="button"
                style={styles.manualBtn}
                onPress={() => navigation.navigate('ManualFoodLog')}
            >
                <Text style={styles.manualBtnText}>{t('foodScan.logManually')}</Text>
            </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.black,
  },
  content: {
    padding: 24,
    alignItems: 'center',
    paddingTop: 60,
  },
  iconContainer: {
    marginBottom: 40,
  },
  iconBack: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: alpha(palette.brand[600], 0.1),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: alpha(palette.brand[600], 0.2),
  },
  brainIcon: { fontSize: 32 },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: palette.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: palette.zinc[500],
    textAlign: 'center',
    marginBottom: 60,
  },
  checklist: {
    width: '100%',
    gap: 1,
    backgroundColor: theme.glass.fill,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 80,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
  checkItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: palette.black,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.card,
  },
  checkLabel: {
    fontSize: 16,
    color: palette.white,
  },
  checkRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkValue: {
    fontSize: 16,
    fontWeight: '600',
    color: palette.white,
  },
  checkDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.glass.fillStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDotComplete: {
    backgroundColor: palette.success[500],
  },
  checkIcon: {
    color: palette.black,
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    width: '100%',
    gap: 24,
  },
  scanBtn: {
    backgroundColor: palette.brand[500],
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  scanBtnDisabled: {
    opacity: 0.5,
  },
  scanBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: palette.black,
  },
  uploadIcon: { fontSize: 18 },
  barcodeBtn: {
    backgroundColor: 'transparent',
    height: 64,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: palette.brand[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  barcodeBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: palette.brand[500],
  },
  manualBtn: {
    alignItems: 'center',
  },
  manualBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: palette.brand[500],
  },
});
