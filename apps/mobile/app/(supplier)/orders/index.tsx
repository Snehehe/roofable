import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Order } from '@roofable/shared';

export default function SupplierOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase.from('orders').select('*, contractor_profiles(company_name)').eq('supplier_id', user!.id).order('created_at', { ascending: false });
      setOrders((data ?? []) as Order[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  return (
    <FlatList
      style={styles.container}
      data={orders}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => router.push(`/(supplier)/orders/${item.id}` as never)}>
          <View style={styles.row}>
            <Text style={styles.orderId}>Order #{item.id.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.payout}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.supplier_payout / 100)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.contractor}>{(item as { contractor_profiles?: { company_name: string } }).contractor_profiles?.company_name}</Text>
            <Text style={styles.status}>{item.status.replace('_', ' ')}</Text>
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>No orders yet</Text></View>}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray[50] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  list: { padding: 12, gap: 10 },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.gray[200] },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderId: { fontSize: 15, fontWeight: '600', color: Colors.gray[900] },
  payout: { fontSize: 15, fontWeight: '700', color: Colors.green[700] },
  contractor: { fontSize: 13, color: Colors.gray[500] },
  status: { fontSize: 12, color: Colors.gray[500], textTransform: 'capitalize' },
  emptyText: { fontSize: 15, color: Colors.gray[400] },
});
