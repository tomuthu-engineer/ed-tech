import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { AppTabParamList } from './types';
import { HomeStack } from './HomeStack';
import { LearningStack } from './LearningStack';
import { CommunityStack } from './CommunityStack';
import { TabBar } from './TabBar';

const Tab = createBottomTabNavigator<AppTabParamList>();

export function AppNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={props => <TabBar {...props} />}>
      <Tab.Screen name="HomeTab" component={HomeStack} />
      <Tab.Screen name="LearningTab" component={LearningStack} />
      <Tab.Screen name="CommunityTab" component={CommunityStack} />
    </Tab.Navigator>
  );
}


