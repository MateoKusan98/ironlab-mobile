import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardScreen } from '../screens/coach/DashboardScreen';
import { ClientDetailScreen } from '../screens/coach/ClientDetailScreen';
import { CreateWorkoutScreen } from '../screens/coach/CreateWorkoutScreen';
import { NotesScreen } from '../screens/coach/NotesScreen';
import { FormCheckQueueScreen } from '../screens/coach/FormCheckQueueScreen';
import { PlanReviewQueueScreen } from '../screens/coach/PlanReviewQueueScreen';
import { AddClientScreen } from '../screens/coach/AddClientScreen';
import { PlanReviewDetailScreen } from '../screens/coach/PlanReviewDetailScreen';
import { ProfileScreen } from '../screens/client/ProfileScreen';
import { theme } from '../theme';
import { Users, UserCircle, ClipboardText } from 'phosphor-react-native';
import { glassTabBarOptions } from './glassTabBar';

export type CoachStackParamList = {
  Dashboard: undefined;
  ClientDetail: { clientId: string; clientName: string };
  CreateWorkout: { clientId: string; clientName: string };
  Notes: { clientId: string; clientName: string };
  FormCheckQueue: undefined;
  AddClient: undefined;
  PlanReviewQueue: undefined;
  PlanReviewDetail: { reviewId: string };
};

export type CoachTabParamList = {
  ClientsStack: undefined;
  ReviewStack: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<CoachStackParamList>();
const Tab = createBottomTabNavigator<CoachTabParamList>();

const CoachStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="ClientDetail" component={ClientDetailScreen} />
      <Stack.Screen name="CreateWorkout" component={CreateWorkoutScreen} />
      <Stack.Screen name="Notes" component={NotesScreen} />
      <Stack.Screen name="FormCheckQueue" component={FormCheckQueueScreen} />
      <Stack.Screen name="PlanReviewQueue" component={PlanReviewQueueScreen} />
      <Stack.Screen name="PlanReviewDetail" component={PlanReviewDetailScreen} />
      <Stack.Screen name="AddClient" component={AddClientScreen} />
    </Stack.Navigator>
  );
};

/**
 * The review tab gets its own stack rather than sharing the clients one: a coach who
 * opens a draft, then a client, then presses back should land where they started, and a
 * single shared stack interleaves the two histories.
 */
const ReviewStack: React.FC = () => (
  <Stack.Navigator
    screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}
  >
    <Stack.Screen name="PlanReviewQueue" component={PlanReviewQueueScreen} />
    <Stack.Screen name="PlanReviewDetail" component={PlanReviewDetailScreen} />
  </Stack.Navigator>
);

const COACH_TAB_ICONS = { ClientsStack: Users, ReviewStack: ClipboardText, Profile: UserCircle };

export const CoachTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => glassTabBarOptions(route.name, COACH_TAB_ICONS)}
    >
      <Tab.Screen
        name="ClientsStack"
        component={CoachStack}
        options={{ tabBarLabel: 'Clients' }}
      />
      <Tab.Screen
        name="ReviewStack"
        component={ReviewStack}
        options={{ tabBarLabel: 'Review' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};
