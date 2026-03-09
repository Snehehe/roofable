import { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import { StripeProvider } from '@stripe/stripe-react-native';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY!;

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      router.replace('/(auth)/login');
    } else {
      const role = session.user.user_metadata?.role;
      if (role === 'contractor') router.replace('/(contractor)');
      else if (role === 'supplier') router.replace('/(supplier)');
    }
  }, [ready, session]);

  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <Stack screenOptions={{ headerShown: false }} />
    </StripeProvider>
  );
}
