import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Colors } from '@/constants/colors';

export default function SupplierTabLayout() {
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
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarLabel: 'Home', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⊞</Text> }} />
      <Tabs.Screen name="listings/index" options={{ title: 'My Listings', tabBarLabel: 'Listings', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📝</Text> }} />
      <Tabs.Screen name="quotes/index" options={{ title: 'Quotes', tabBarLabel: 'Quotes', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📋</Text> }} />
      <Tabs.Screen name="orders/index" options={{ title: 'Orders', tabBarLabel: 'Orders', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📦</Text> }} />
    </Tabs>
  );
}
