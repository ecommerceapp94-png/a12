import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { SettingsStackParamList } from './types';
import { FiltersScreen } from '../screens/settings/FiltersScreen';
import { DistanceScreen } from '../screens/settings/DistanceScreen';
import { AgeRangeScreen } from '../screens/settings/AgeRangeScreen';
import { PremiumScreen } from '../screens/settings/PremiumScreen';
import { SubscribeScreen } from '../screens/settings/SubscribeScreen';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export const SettingsNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="Filters" component={FiltersScreen} />
    <Stack.Screen name="Distance" component={DistanceScreen} />
    <Stack.Screen name="AgeRange" component={AgeRangeScreen} />
    <Stack.Screen name="Premium" component={PremiumScreen} />
    <Stack.Screen name="Subscribe" component={SubscribeScreen} />
  </Stack.Navigator>
);
