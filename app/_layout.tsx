import { Stack } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import colors from '../constants/colors';
import { configureApi } from '../services/api';

export default function RootLayout() {
  useEffect(() => {
    (async () => {
      try {
        await configureApi();
        // show resolved baseURL in Metro/device logs for debugging
        try {
          const { getApiBaseUrl } = await import('../services/api');
          console.log('Runtime API baseURL:', getApiBaseUrl());
        } catch (e) {
          console.warn('Could not read runtime baseURL', e);
        }
      } catch (err) {
        console.warn('configureApi failed', err);
      }
    })();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerShown: false,
          headerTintColor: colors.textWhite,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 20,
          },
          headerShadowVisible: false,
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}
