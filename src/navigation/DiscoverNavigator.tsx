import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from './types';
import { SwipeScreen } from '../screens/discover/SwipeScreen';
import { ProfileDetailScreen } from '../screens/discover/ProfileDetailScreen';
import { PhotoGalleryScreen } from '../screens/discover/PhotoGalleryScreen';
import { InterestPeersScreen } from '../screens/discover/InterestPeersScreen';
import { MatchAnimationScreen } from '../screens/discover/MatchAnimationScreen';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export const DiscoverNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="Swipe" component={SwipeScreen} />
    <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
    <Stack.Screen
      name="PhotoGallery"
      component={PhotoGalleryScreen}
      options={{ presentation: 'fullScreenModal', animation: 'fade' }}
    />
    <Stack.Screen name="InterestPeers" component={InterestPeersScreen} />
    <Stack.Screen
      name="MatchAnimation"
      component={MatchAnimationScreen}
      options={{ presentation: 'transparentModal', animation: 'fade' }}
    />
  </Stack.Navigator>
);
