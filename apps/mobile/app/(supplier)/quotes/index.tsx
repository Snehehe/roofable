import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Quote } from '@roofable/shared';

export default function SupplierQuotesScreen() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase.from('quotes').select('*, contractor_profiles(company_name)').eq('supplier_id', user!.id).order('created_at', { ascending: false });
      setQuotes((data ?? []) as Quote[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  return (
    <FlatList
      style={styles.container}
      data={quotes}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => router.push(`/(supplier)/quotes/${item.id}` as never)}>
          <View style={styles.row}>
            <Text style={styles.cardId}>Quote #{item.id.slice(0, 8).toUpperCase()}</Text>
            <View style={[styles.badge, item.status === 'pending' ? styles.badgePending : styles.badgeOther]}>
              <Text style={styles.badgeText}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.contractor}>{(item as { contractor_profiles?: { company_name: string } }).contractor_profiles?.company_name}</Text>
        </TouchableOpacity>
      )}
      ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>No quote requests yet</Text></View>}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray[50] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  list: { padding: 12, gap: 10 },
  card: { backgroundColor: Colors.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.gray[200] },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardId: { fontSize: 15, fontWeight: '600', color: Colors.gray[900] },
  contractor: { fontSize: 13, color: Colors.gray[500] },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  badgePending: { backgroundColor: '#fef9c3' },
  badgeOther: { backgroundColor: Colors.gray[100] },
  badgeText: { fontSize: 11, fontWeight: '500', color: Colors.gray[700], textTransform: 'capitalize' },
  emptyText: { fontSize: 15, color: Colors.gray[400] },
});
