import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ProfileStackParamList } from './types';
import { ProfileEditScreen } from '../screens/profile/ProfileEditScreen';
import { AddPhotoScreen } from '../screens/profile/AddPhotoScreen';
import { PromptsPickerScreen } from '../screens/profile/PromptsPickerScreen';
import { InterestsPickerScreen } from '../screens/profile/InterestsPickerScreen';
import { PreviewScreen } from '../screens/profile/PreviewScreen';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export const ProfileNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
    <Stack.Screen name="AddPhoto" component={AddPhotoScreen} />
    <Stack.Screen name="PromptsPicker" component={PromptsPickerScreen} />
    <Stack.Screen name="InterestsPicker" component={InterestsPickerScreen} />
    <Stack.Screen
      name="Preview"
      component={PreviewScreen}
      options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
    />
  </Stack.Navigator>
);
