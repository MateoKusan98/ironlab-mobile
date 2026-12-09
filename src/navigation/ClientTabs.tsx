import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/client/HomeScreen';
import { WorkoutScreen } from '../screens/client/WorkoutScreen';
import { NutritionDashboardScreen } from '../screens/client/NutritionDashboardScreen';
import { CommunityFeedScreen } from '../screens/community/CommunityFeedScreen';
import { ProfileScreen } from '../screens/client/ProfileScreen';
import { glassTabBarOptions } from './glassTabBar';
import { useTranslation } from 'react-i18next';
import { House, Barbell, ForkKnife, Users, UserCircle } from 'phosphor-react-native';

export type ClientTabParamList = {
  Home: undefined;
  Workouts: undefined;
  Nutrition: undefined;
  Community: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<ClientTabParamList>();

const CLIENT_TAB_ICONS = { Home: House, Workouts: Barbell, Nutrition: ForkKnife, Community: Users, Profile: UserCircle };

export const ClientTabs: React.FC = () => {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => glassTabBarOptions(route.name, CLIENT_TAB_ICONS)}
    >
      <Tab.Screen name="Home"      component={HomeScreen}               options={{ tabBarLabel: t('nav.home') }} />
      <Tab.Screen name="Workouts"  component={WorkoutScreen}            options={{ tabBarLabel: t('nav.workouts') }} />
      <Tab.Screen name="Nutrition" component={NutritionDashboardScreen} options={{ tabBarLabel: t('nav.nutrition') }} />
      <Tab.Screen name="Community" component={CommunityFeedScreen}      options={{ tabBarLabel: t('nav.community') }} />
      <Tab.Screen name="Profile"   component={ProfileScreen}            options={{ tabBarLabel: t('nav.profile') }} />
    </Tab.Navigator>
  );
};
