import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Quote } from '@roofable/shared';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending:   { bg: '#fef9c3', text: '#854d0e' },
  responded: { bg: '#dbeafe', text: '#1e40af' },
  accepted:  { bg: '#dcfce7', text: '#166534' },
  rejected:  { bg: '#fee2e2', text: '#991b1b' },
  expired:   { bg: Colors.gray[100], text: Colors.gray[600] },
};

export default function ContractorQuotesScreen() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase.from('quotes').select('*, supplier_profiles(company_name)').eq('contractor_id', user!.id).order('created_at', { ascending: false });
      setQuotes((data ?? []) as Quote[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.newButton} onPress={() => router.push('/(contractor)/quotes/new' as never)}>
        <Text style={styles.newButtonText}>+ New Quote Request</Text>
      </TouchableOpacity>

      <FlatList
        data={quotes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const sc = STATUS_COLORS[item.status] ?? STATUS_COLORS.pending;
          return (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/(contractor)/quotes/${item.id}` as never)}>
              <View style={styles.cardTop}>
                <Text style={styles.cardId}>Quote #{item.id.slice(0, 8).toUpperCase()}</Text>
                <View style={[styles.badge, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.badgeText, { color: sc.text }]}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.cardSub}>{(item as { supplier_profiles?: { company_name: string } }).supplier_profiles?.company_name}</Text>
              {item.quoted_total && <Text style={styles.cardAmount}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.quoted_total / 100)}</Text>}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>No quotes yet</Text></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray[50] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  newButton: { margin: 12, backgroundColor: Colors.brand[600], borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  newButtonText: { color: Colors.white, fontSize: 15, fontWeight: '600' },
  list: { padding: 12, gap: 10 },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.gray[200] },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardId: { fontSize: 15, fontWeight: '600', color: Colors.gray[900] },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '500', textTransform: 'capitalize' },
  cardSub: { fontSize: 13, color: Colors.gray[500], marginBottom: 4 },
  cardAmount: { fontSize: 16, fontWeight: '700', color: Colors.gray[900] },
  emptyText: { fontSize: 15, color: Colors.gray[400] },
});
