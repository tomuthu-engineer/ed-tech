import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { LearningStackParamList } from './types';
import { LearningScreen } from '../screens/learning/LearningScreen';
import { CourseDetailsScreen } from '../screens/learning/CourseDetailsScreen';
import { VideoPlayerScreen } from '../screens/learning/VideoPlayerScreen';

const Stack = createNativeStackNavigator<LearningStackParamList>();

export function LearningStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LearningMain" component={LearningScreen} />
      <Stack.Screen name="CourseDetails" component={CourseDetailsScreen} />
      <Stack.Screen name="VideoPlayer" component={VideoPlayerScreen} options={{ presentation: 'fullScreenModal' }} />
    </Stack.Navigator>
  );
}
