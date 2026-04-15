import { router } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../src/hooks/useAuth';

export default function Index() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (user) {
      router.replace('/(main)');
    } else {
      router.replace('/(auth)/login');
    }
  }, [user, loading]);

  return null;
}