import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MatchesStackParamList } from './types';
import { MatchesListScreen } from '../screens/matches/MatchesListScreen';
import { ChatScreen } from '../screens/matches/ChatScreen';
import { VoicePlaybackScreen } from '../screens/matches/VoicePlaybackScreen';
import { VideoCallScreen } from '../screens/matches/VideoCallScreen';
import { MatchProfileScreen } from '../screens/matches/MatchProfileScreen';

const Stack = createNativeStackNavigator<MatchesStackParamList>();

export const MatchesNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="MatchesList" component={MatchesListScreen} />
    <Stack.Screen name="Chat" component={ChatScreen} />
    <Stack.Screen
      name="VoicePlayback"
      component={VoicePlaybackScreen}
      options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
    />
    <Stack.Screen
      name="VideoCall"
      component={VideoCallScreen}
      options={{ presentation: 'fullScreenModal', animation: 'fade' }}
    />
    <Stack.Screen name="MatchProfile" component={MatchProfileScreen} />
  </Stack.Navigator>
);
