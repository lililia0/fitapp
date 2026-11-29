import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { store, AppDispatch } from './src/store';
import AppNavigator from './src/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken } from './src/store/authSlice';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function AppInner() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    AsyncStorage.getItem('accessToken').then((token) => {
      if (token) {
        AsyncStorage.getItem('user').then((userJson) => {
          if (userJson) {
            try {
              const user = JSON.parse(userJson);
              dispatch(setToken({ accessToken: token, user }));
            } catch {}
          }
        });
      }
    });
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <AppInner />
      </Provider>
    </GestureHandlerRootView>
  );
}
