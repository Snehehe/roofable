import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Quote, Order } from '@roofable/shared';

function fmt(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function SupplierDashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeListings, setActiveListings] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const [q, o, l] = await Promise.all([
        supabase.from('quotes').select('*').eq('supplier_id', user!.id).order('created_at', { ascending: false }).limit(3),
        supabase.from('orders').select('*').eq('supplier_id', user!.id).order('created_at', { ascending: false }).limit(3),
        supabase.from('listings').select('id').eq('supplier_id', user!.id).eq('is_active', true),
      ]);
      setQuotes((q.data ?? []) as Quote[]);
      setOrders((o.data ?? []) as Order[]);
      setActiveListings(l.data?.length ?? 0);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  const revenue = orders.filter(o => ['paid','processing','shipped','delivered'].includes(o.status)).reduce((s, o) => s + o.supplier_payout, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Supplier Dashboard</Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}><Text style={styles.statLabel}>Revenue</Text><Text style={styles.statValue}>{fmt(revenue)}</Text></View>
        <View style={styles.statCard}><Text style={styles.statLabel}>Listings</Text><Text style={styles.statValue}>{activeListings}</Text></View>
        <View style={styles.statCard}><Text style={styles.statLabel}>Pending</Text><Text style={styles.statValue}>{quotes.filter(q => q.status === 'pending').length}</Text></View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Incoming Quotes</Text>
        {quotes.length === 0 ? <Text style={styles.emptyText}>No quotes yet</Text> : quotes.map(q => (
          <TouchableOpacity key={q.id} style={styles.listItem} onPress={() => router.push(`/(supplier)/quotes/${q.id}` as never)}>
            <Text style={styles.listItemTitle}>Quote #{q.id.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.listItemSub}>{q.status}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        {orders.length === 0 ? <Text style={styles.emptyText}>No orders yet</Text> : orders.map(o => (
          <TouchableOpacity key={o.id} style={styles.listItem} onPress={() => router.push(`/(supplier)/orders/${o.id}` as never)}>
            <Text style={styles.listItemTitle}>Order #{o.id.slice(0, 8).toUpperCase()}</Text>
            <View style={styles.listItemMeta}>
              <Text style={styles.listItemSub}>{o.status}</Text>
              <Text style={styles.listItemAmount}>{fmt(o.supplier_payout)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray[50] },
  content: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: '700', color: Colors.gray[900], marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.gray[200] },
  statLabel: { fontSize: 11, color: Colors.gray[500], marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: Colors.gray[900] },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.gray[900], marginBottom: 10 },
  listItem: { backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.gray[200] },
  listItemTitle: { fontSize: 14, fontWeight: '600', color: Colors.gray[900], marginBottom: 4 },
  listItemMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  listItemSub: { fontSize: 12, color: Colors.gray[500], textTransform: 'capitalize' },
  listItemAmount: { fontSize: 13, fontWeight: '600', color: Colors.green[700] },
  emptyText: { fontSize: 14, color: Colors.gray[400] },
});
