import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Quote, Order } from '@roofable/shared';

function formatCurrency(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function ContractorDashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const [q, o] = await Promise.all([
        supabase.from('quotes').select('*').eq('contractor_id', user!.id).order('created_at', { ascending: false }).limit(3),
        supabase.from('orders').select('*').eq('contractor_id', user!.id).order('created_at', { ascending: false }).limit(3),
      ]);
      setQuotes((q.data ?? []) as Quote[]);
      setOrders((o.data ?? []) as Order[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  const totalSpend = orders.filter(o => ['paid','processing','shipped','delivered'].includes(o.status)).reduce((s, o) => s + o.subtotal, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Good morning! 👋</Text>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { flex: 1 }]}>
          <Text style={styles.statLabel}>Total Spend</Text>
          <Text style={styles.statValue}>{formatCurrency(totalSpend)}</Text>
        </View>
        <View style={[styles.statCard, { flex: 1 }]}>
          <Text style={styles.statLabel}>Active Orders</Text>
          <Text style={styles.statValue}>{orders.filter(o => ['paid','processing','shipped'].includes(o.status)).length}</Text>
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/(contractor)/catalog/index')}>
          <Text style={styles.primaryButtonText}>Browse Material Catalog →</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Quotes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Quotes</Text>
        {quotes.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyText}>No quotes yet</Text></View>
        ) : quotes.map((q) => (
          <TouchableOpacity key={q.id} style={styles.listItem} onPress={() => router.push(`/(contractor)/quotes/${q.id}` as never)}>
            <Text style={styles.listItemTitle}>Quote #{q.id.slice(0, 8).toUpperCase()}</Text>
            <View style={styles.listItemMeta}>
              <Text style={styles.listItemSub}>{q.status}</Text>
              {q.quoted_total && <Text style={styles.listItemAmount}>{formatCurrency(q.quoted_total)}</Text>}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Orders */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        {orders.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyText}>No orders yet</Text></View>
        ) : orders.map((o) => (
          <TouchableOpacity key={o.id} style={styles.listItem} onPress={() => router.push(`/(contractor)/orders/${o.id}` as never)}>
            <Text style={styles.listItemTitle}>Order #{o.id.slice(0, 8).toUpperCase()}</Text>
            <View style={styles.listItemMeta}>
              <Text style={styles.listItemSub}>{o.status}</Text>
              <Text style={styles.listItemAmount}>{formatCurrency(o.subtotal)}</Text>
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
  greeting: { fontSize: 20, fontWeight: '700', color: Colors.gray[900], marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.gray[200] },
  statLabel: { fontSize: 12, color: Colors.gray[500], marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '700', color: Colors.gray[900] },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.gray[900], marginBottom: 10 },
  primaryButton: { backgroundColor: Colors.brand[600], borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: Colors.white, fontSize: 15, fontWeight: '600' },
  listItem: { backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.gray[200] },
  listItemTitle: { fontSize: 14, fontWeight: '600', color: Colors.gray[900], marginBottom: 4 },
  listItemMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  listItemSub: { fontSize: 12, color: Colors.gray[500], textTransform: 'capitalize' },
  listItemAmount: { fontSize: 13, fontWeight: '600', color: Colors.gray[900] },
  emptyCard: { backgroundColor: Colors.white, borderRadius: 12, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: Colors.gray[200] },
  emptyText: { color: Colors.gray[400], fontSize: 14 },
});
