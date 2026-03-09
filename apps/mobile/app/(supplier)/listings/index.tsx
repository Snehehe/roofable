import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Listing } from '@roofable/shared';

export default function SupplierListingsScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase.from('listings').select('*').eq('supplier_id', user!.id).order('created_at', { ascending: false });
      setListings((data ?? []) as Listing[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.newButton} onPress={() => router.push('/(supplier)/listings/new' as never)}>
        <Text style={styles.newButtonText}>+ Create New Listing</Text>
      </TouchableOpacity>
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <View style={[styles.badge, { backgroundColor: item.is_active ? Colors.green[100] : Colors.gray[100] }]}>
                <Text style={[styles.badgeText, { color: item.is_active ? Colors.green[800] : Colors.gray[600] }]}>{item.is_active ? 'Active' : 'Inactive'}</Text>
              </View>
            </View>
            <Text style={styles.category}>{item.category}</Text>
            <Text style={styles.price}>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.unit_price / 100)} {item.unit}</Text>
          </View>
        )}
        ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>No listings yet</Text></View>}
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.gray[900], marginRight: 8 },
  category: { fontSize: 12, color: Colors.gray[500], marginBottom: 6, textTransform: 'capitalize' },
  price: { fontSize: 14, fontWeight: '600', color: Colors.gray[900] },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '500' },
  emptyText: { fontSize: 15, color: Colors.gray[400] },
});
