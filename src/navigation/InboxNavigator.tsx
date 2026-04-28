import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { InboxStackParamList } from './types';
import { ConversationsScreen } from '../screens/inbox/ConversationsScreen';
import { FullChatScreen } from '../screens/inbox/FullChatScreen';
import { AttachmentPickerScreen } from '../screens/inbox/AttachmentPickerScreen';
import { MessageDeliveryScreen } from '../screens/inbox/MessageDeliveryScreen';
import { QuickProfileScreen } from '../screens/inbox/QuickProfileScreen';

const Stack = createNativeStackNavigator<InboxStackParamList>();

export const InboxNavigator: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="Conversations" component={ConversationsScreen} />
    <Stack.Screen name="FullChat" component={FullChatScreen} />
    <Stack.Screen
      name="AttachmentPicker"
      component={AttachmentPickerScreen}
      options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
    />
    <Stack.Screen name="MessageDelivery" component={MessageDeliveryScreen} />
    <Stack.Screen
      name="QuickProfile"
      component={QuickProfileScreen}
      options={{ presentation: 'transparentModal', animation: 'fade' }}
    />
  </Stack.Navigator>
);
