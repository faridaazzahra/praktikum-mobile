import React, { useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { supabase } from '../utils/supabase';
import LoginScreen from '../screens/LoginScreen';
import ProjectSelectionScreen from '../screens/ProjectSelectionScreen';
import NotesScreen from '../screens/NotesScreen';
import TodoScreen from '../screens/TodoScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cek sesi saat mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setLoading(false);
    });

    // Dengarkan perubahan auth
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  if (loading) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="ProjectSelection" component={ProjectSelectionScreen} />
          <Stack.Screen name="Notes" component={NotesScreen} />
          <Stack.Screen name="Todo" component={TodoScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}