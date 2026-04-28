import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { UserDataProvider } from './src/context/UserDataContext';
import { ToastProvider } from './src/context/ToastContext';
import { AIAssistantProvider } from './src/context/AIAssistantContext';
import { RootNavigator } from './src/navigation/RootNavigator';

const Shell: React.FC = () => {
  const { resolved } = useTheme();
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <UserDataProvider>
        <ToastProvider>
          <AIAssistantProvider>
            <RootNavigator />
          </AIAssistantProvider>
        </ToastProvider>
      </UserDataProvider>
    </>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <ThemeProvider>
            <Shell />
          </ThemeProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
