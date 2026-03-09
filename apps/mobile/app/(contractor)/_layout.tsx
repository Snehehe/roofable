import { Tabs } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function ContractorTabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.gray[900] },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: Colors.gray[900], borderTopColor: Colors.gray[800] },
        tabBarActiveTintColor: Colors.brand[400],
        tabBarInactiveTintColor: Colors.gray[500],
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarLabel: 'Home', tabBarIcon: ({ color }) => <TabIcon color={color}>⊞</TabIcon> }} />
      <Tabs.Screen name="catalog/index" options={{ title: 'Catalog', tabBarLabel: 'Catalog', tabBarIcon: ({ color }) => <TabIcon color={color}>🔍</TabIcon> }} />
      <Tabs.Screen name="quotes/index" options={{ title: 'Quotes', tabBarLabel: 'Quotes', tabBarIcon: ({ color }) => <TabIcon color={color}>📋</TabIcon> }} />
      <Tabs.Screen name="orders/index" options={{ title: 'Orders', tabBarLabel: 'Orders', tabBarIcon: ({ color }) => <TabIcon color={color}>📦</TabIcon> }} />
    </Tabs>
  );
}

function TabIcon({ color, children }: { color: string; children: string }) {
  return <Text style={{ color, fontSize: 18 }}>{children}</Text>;
}

import { Text } from 'react-native';
