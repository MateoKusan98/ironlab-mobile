import React, { useEffect } from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/auth.store';
import { registerPushToken } from '../services/pushNotification.service';
import { BodyScanAnalysis, UserRole } from '@shared';
import { ImpersonationBanner } from '../components/ImpersonationBanner';
import { AuthStack } from './AuthStack';
import { SetupWizardScreen } from '../screens/setup/SetupWizardScreen';
import { ClientTabs } from './ClientTabs';
import { CoachTabs } from './CoachTabs';
import { theme } from '../theme';
import { BodyScanScreen } from '../screens/nutrition/BodyScanScreen';
import { ScanResultScreen } from '../screens/nutrition/ScanResultScreen';
import { FoodScanOnboardingScreen } from '../screens/nutrition/FoodScanOnboardingScreen';
import { FoodDetailsScreen } from '../screens/nutrition/FoodDetailsScreen';
import { ManualFoodLogScreen } from '../screens/nutrition/ManualFoodLogScreen';
import { MealScanScreen } from '../screens/nutrition/MealScanScreen';
import { BarcodeScanScreen } from '../screens/nutrition/BarcodeScanScreen';
import { MyMealsScreen } from '../screens/nutrition/MyMealsScreen';
import { BrowseMealsScreen } from '../screens/nutrition/BrowseMealsScreen';

// AI Coach Screens
import { AICoachWelcomeScreen } from '../screens/ai-coach/AICoachWelcomeScreen';
import { AICoachSetupScreen } from '../screens/ai-coach/AICoachSetupScreen';
import { AICoachExtendedSetupScreen } from '../screens/ai-coach/AICoachExtendedSetupScreen';
import { AICoachSettingsScreen } from '../screens/ai-coach/AICoachSettingsScreen';
import { NotificationSettingsScreen } from '../screens/client/NotificationSettingsScreen';
import { navigationRef } from './navigationRef';
import { useNotificationTapRouting } from './useNotificationTapRouting';
import { AICoachChatScreen } from '../screens/ai-coach/AICoachChatScreen';
import { AICoachPlanScreen } from '../screens/ai-coach/AICoachPlanScreen';
import { DailyCheckInScreen } from '../screens/client/DailyCheckInScreen';
import { PathTreeScreen } from '../screens/ai-coach/PathTreeScreen';
import { StrengthBlockScreen } from '../screens/ai-coach/strength-block/StrengthBlockScreen';

// Session Logger Screens
import { StartSessionScreen } from '../screens/session/StartSessionScreen';
import { ActiveWorkoutScreen } from '../screens/session/ActiveWorkoutScreen';
import { SessionSummaryScreen } from '../screens/session/SessionSummaryScreen';
import { CardioLogScreen } from '../screens/session/CardioLogScreen';
import { WorkoutHistoryScreen } from '../screens/client/WorkoutHistoryScreen';
import { ProgressScreen } from '../screens/client/ProgressScreen';
import { StatsScreen } from '../screens/client/StatsScreen';
import { PRScreen } from '../screens/client/PRScreen';
import { SessionDetailScreen } from '../screens/client/SessionDetailScreen';
import { ExerciseHistoryScreen } from '../screens/client/exercise-history/ExerciseHistoryScreen';
import { RpeCalculatorScreen } from '../screens/client/rpe-calculator/RpeCalculatorScreen';

// Program Creator Screens
import { ProgramCreatorStartScreen } from '../screens/client/program-builder/ProgramCreatorStartScreen';
import { ProgramCreatorStructureScreen } from '../screens/client/program-builder/ProgramCreatorStructureScreen';
import { ProgramCreatorWeeksScreen } from '../screens/client/program-builder/ProgramCreatorWeeksScreen';
import { ProgramCreatorDayScreen } from '../screens/client/program-builder/ProgramCreatorDayScreen';
import { SupportChatScreen } from '../screens/support/SupportChatScreen';
import { FormCheckScreen } from '../screens/form-check/FormCheckScreen';
import { QuizScreen } from '../screens/client/QuizScreen';
import { AdminUsersScreen } from '../screens/admin/AdminUsersScreen';
import { AdminAILabScreen } from '../screens/admin/AdminAILabScreen';
import { AdminIdeasScreen } from '../screens/admin/AdminIdeasScreen';
import { AdminLogsScreen } from '../screens/admin/AdminLogsScreen';
import { SubmitIdeaScreen } from '../screens/client/SubmitIdeaScreen';
import { BadgesScreen } from '../screens/client/BadgesScreen';
import { CreatePostScreen } from '../screens/community/CreatePostScreen';
import { PostDetailScreen } from '../screens/community/PostDetailScreen';
import { UserProfileScreen } from '../screens/community/UserProfileScreen';
import { MessagesScreen } from '../screens/messaging/MessagesScreen';
import { ConversationScreen } from '../screens/messaging/ConversationScreen';
import type { LoadBasisView } from '../services/ai-coach.service';

/** A meal/food handed to the details screen, either scanned or picked from search. */
export type FoodDetailsParam = {
  id?: string;
  name?: string;
  /** Meals coming from the log carry `mealName`; the details screen prefers it. */
  mealName?: string | null;
  notes?: string | null;
  imageUrl?: string | null;
  prepTime?: number | string | null;
  rating?: number | null;
  servings?: string | null;
  benefits?: string[];
  // Nullable to match FoodLogResponse, which is passed straight through from the
  // meal list — the details screen already treats a missing macro as unknown.
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  image?: string | null;
  tags?: string[];
  ingredients?: { name: string; amount?: string; calories?: number }[];
  instructions?: string[];
  fullInstructions?: { step: string; text: string }[];
};

export type RootStackParamList = {
  Auth: undefined;
  Badges: undefined;
  Setup: undefined;
  ClientApp: undefined;
  CoachApp: undefined;
  CreatePost: undefined;
  PostDetail: { postId: string };
  UserProfile: { userId: string; userName: string };
  Messages: undefined;
  Conversation: { conversationId: string; otherUserId: string; otherUserName: string };
  BodyScan: { returnTo?: string };
  ScanResult: { analysis: BodyScanAnalysis };
  FoodScanOnboarding: undefined;
  FoodDetails: { food?: FoodDetailsParam };
  ManualFoodLog: { prefill?: { mealName?: string; calories?: number; protein?: number; carbs?: number; fat?: number; category?: string; imageUri?: string; ingredients?: { name: string; amount?: string; calories?: number; protein?: number; carbs?: number; fat?: number }[] } } | undefined;
  MealScan: undefined;
  BarcodeScanner: undefined;
  MyMeals: undefined;
  BrowseMeals: undefined;
  ProgramCreatorStart: undefined;
  ProgramCreatorStructure: undefined;
  ProgramCreatorWeeks: undefined;
  ProgramCreatorDay: { blockIndex: number, weekIndex: number, dayIndex: number };
  AICoachWelcome: undefined;
  AICoachSetup: undefined;
  AICoachExtendedSetup: { preferences?: import('../services/ai-coach.service').CoachPreferences; editMode?: boolean; express?: boolean; experienceLevel?: 'novice' | 'beginner' | 'intermediate' | 'advanced' };
  // `focusSection` opens that section expanded — the one-tap route from a load
  // derivation that says the athlete's stored max has gone stale.
  AICoachSettings: { focusSection?: string } | undefined;
  AICoachChat: { preferences?: import('../services/ai-coach.service').CoachPreferences };
  AICoachPlan: undefined;
  DailyCheckIn: undefined;
  PathTree: undefined;
  StrengthBlock: undefined;
  WorkoutHistory: undefined;
  Progress: undefined;
  Stats: undefined;
  PRs: undefined;
  SessionDetail: { sessionId: string };
  /** Every logged session of one movement — `name` as logged or prescribed. */
  ExerciseHistory: { name: string };
  RpeCalculator: undefined;
  StartSession: { plan?: string; nextSessionJson?: import('../services/ai-coach.service').NextSession | null; freeSession?: boolean; makeUp?: boolean; skipNext?: boolean; trainAhead?: boolean };
  ActiveWorkout: { sessionId: string; plannedExercises?: { name: string; sets: number; reps: number; weight: number; rpe?: number; weightPerc?: number; cue?: string; barLoaded?: boolean; loadBasis?: LoadBasisView }[]; planGeneratedAt?: string | null; barLoading?: import('../services/ai-coach.service').BarLoading | null };
  SessionSummary: { sessionId: string; durationMinutes: number; prs?: { type: string; label: string; value: number; previous: number | null; exerciseName: string; tier: 'pr' | 'mini'; e1rm?: number; prevE1rm?: number | null }[] };
  CardioLog: undefined;
  SupportChat: undefined;
  NotificationSettings: undefined;
  FormCheck: undefined;
  AdminUsers: undefined;
  AdminAILab: { userId?: string; userName?: string };
  AdminIdeas: undefined;
  AdminLogs: undefined;
  SubmitIdea: undefined;
  Quiz: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.card,
    text: theme.colors.text,
    border: theme.colors.border,
    notification: theme.colors.accent,
  },
};

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, user, impersonator } = useAuthStore();

  // Once the user is logged in (fresh login or a restored session), register this
  // device's Expo push token with the backend so it can send push notifications.
  useEffect(() => {
    if (isAuthenticated) {
      registerPushToken();
    }
  }, [isAuthenticated]);
  useNotificationTapRouting(isAuthenticated);

  return (
    <NavigationContainer theme={navTheme} ref={navigationRef}>
      <View style={{ flex: 1 }}>
        {/* Sits in normal flow above the navigator so it pushes screens down. */}
        <ImpersonationBanner />
        <SafeAreaInsetsContext.Consumer>
          {(insets) => (
            <SafeAreaInsetsContext.Provider
              value={{
                // While the bar is shown it covers the status-bar area, so zero the
                // content's top inset to avoid a double gap; pass through otherwise.
                top: impersonator ? 0 : insets?.top ?? 0,
                bottom: insets?.bottom ?? 0,
                left: insets?.left ?? 0,
                right: insets?.right ?? 0,
              }}
            >
              <View style={{ flex: 1 }}>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  {!isAuthenticated ? (
                    <Stack.Screen name="Auth" component={AuthStack} />
                  ) : user?.role === UserRole.ROLE_COACH ? (
                    <>
                      <Stack.Screen name="CoachApp" component={CoachTabs} />
                      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
                    </>
                  ) : (
                    <>
                      <Stack.Group>
                        {user?.isSetupComplete ? (
                          <Stack.Screen name="ClientApp" component={ClientTabs} />
                        ) : (
                          <Stack.Screen name="Setup" component={SetupWizardScreen} />
                        )}
                      </Stack.Group>

                      <Stack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
                        <Stack.Screen name="BodyScan" component={BodyScanScreen} />
                        <Stack.Screen name="ScanResult" component={ScanResultScreen} />
                        <Stack.Screen name="FoodScanOnboarding" component={FoodScanOnboardingScreen} />
                        <Stack.Screen name="FoodDetails" component={FoodDetailsScreen} />
                        <Stack.Screen name="ManualFoodLog" component={ManualFoodLogScreen} />
                        <Stack.Screen name="MealScan" component={MealScanScreen} />
                        <Stack.Screen name="BarcodeScanner" component={BarcodeScanScreen} />
                        <Stack.Screen name="MyMeals" component={MyMealsScreen} />
                        <Stack.Screen name="BrowseMeals" component={BrowseMealsScreen} />
                      </Stack.Group>

                      <Stack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
                        <Stack.Screen name="AICoachWelcome" component={AICoachWelcomeScreen} />
                        <Stack.Screen name="AICoachSetup" component={AICoachSetupScreen} />
                        <Stack.Screen name="AICoachExtendedSetup" component={AICoachExtendedSetupScreen} />
                        <Stack.Screen name="AICoachSettings" component={AICoachSettingsScreen} />
                        <Stack.Screen name="AICoachChat" component={AICoachChatScreen} />
                        <Stack.Screen name="AICoachPlan" component={AICoachPlanScreen} />
                        <Stack.Screen name="DailyCheckIn" component={DailyCheckInScreen} />
                        <Stack.Screen name="PathTree" component={PathTreeScreen} />
                        <Stack.Screen name="StrengthBlock" component={StrengthBlockScreen} />
                      </Stack.Group>

                      <Stack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
                        <Stack.Screen name="StartSession" component={StartSessionScreen} />
                        <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
                        <Stack.Screen name="SessionSummary" component={SessionSummaryScreen} />
                        <Stack.Screen name="CardioLog" component={CardioLogScreen} />
                      </Stack.Group>

                      <Stack.Screen name="WorkoutHistory" component={WorkoutHistoryScreen} />
                      <Stack.Screen name="Progress" component={ProgressScreen} />
                      <Stack.Screen name="Stats" component={StatsScreen} />
                      <Stack.Screen name="PRs" component={PRScreen} />
                      <Stack.Screen name="SessionDetail" component={SessionDetailScreen} />
                      <Stack.Screen name="ExerciseHistory" component={ExerciseHistoryScreen} />
                      <Stack.Screen name="RpeCalculator" component={RpeCalculatorScreen} />

                      <Stack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
                        <Stack.Screen name="ProgramCreatorStart" component={ProgramCreatorStartScreen} />
                        <Stack.Screen name="ProgramCreatorStructure" component={ProgramCreatorStructureScreen} />
                        <Stack.Screen name="ProgramCreatorWeeks" component={ProgramCreatorWeeksScreen} />
                        <Stack.Screen name="ProgramCreatorDay" component={ProgramCreatorDayScreen} />
                      </Stack.Group>

                      <Stack.Screen name="SupportChat" component={SupportChatScreen} />
                      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
                      <Stack.Screen name="FormCheck" component={FormCheckScreen} />
                      <Stack.Screen name="Quiz" component={QuizScreen} />
                      <Stack.Screen name="Badges" component={BadgesScreen} />
                      <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
                      <Stack.Screen name="AdminAILab" component={AdminAILabScreen} />
                      <Stack.Screen name="AdminIdeas" component={AdminIdeasScreen} />
                      <Stack.Screen name="AdminLogs" component={AdminLogsScreen} />
                      <Stack.Screen name="SubmitIdea" component={SubmitIdeaScreen} />
                      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ presentation: 'modal' }} />
                      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
                      <Stack.Screen name="UserProfile" component={UserProfileScreen} />
                      <Stack.Screen name="Messages" component={MessagesScreen} />
                      <Stack.Screen name="Conversation" component={ConversationScreen} />
                    </>
                  )}
                </Stack.Navigator>
              </View>
            </SafeAreaInsetsContext.Provider>
          )}
        </SafeAreaInsetsContext.Consumer>
      </View>
    </NavigationContainer>
  );
};
