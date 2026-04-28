import React from 'react';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { ChatScreen } from '../matches/ChatScreen';
import type { InboxStackParamList } from '../../navigation/types';

// FullChatScreen delegates to ChatScreen; the chat component uses `useRoute`
// for the profileId param and works in either stack (MatchesStack.Chat or
// InboxStack.FullChat) because both stacks register screens with identical
// params.
type Route = RouteProp<InboxStackParamList, 'FullChat'>;

export const FullChatScreen: React.FC = () => {
  useRoute<Route>();
  return <ChatScreen />;
};
