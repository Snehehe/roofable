import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import type { Listing } from '@roofable/shared';

function formatCurrency(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function CatalogScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function loadListings(q?: string) {
    setLoading(true);
    let query = supabase.from('listings').select('*, supplier_profiles(company_name)').eq('is_active', true).order('created_at', { ascending: false });
    if (q) query = query.textSearch('search_vector', q, { type: 'websearch' });
    const { data } = await query;
    setListings((data ?? []) as Listing[]);
    setLoading(false);
  }

  useEffect(() => { loadListings(); }, []);

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search materials..."
          placeholderTextColor={Colors.gray[400]}
          onSubmitEditing={() => loadListings(search)}
          returnKeyType="search"
        />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={Colors.brand[600]} /></View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/(contractor)/catalog/${item.id}` as never)}>
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imagePlaceholderText}>🏗️</Text>
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{item.category}</Text>
                  </View>
                </View>
                <Text style={styles.supplierName}>{(item as { supplier_profiles?: { company_name: string } }).supplier_profiles?.company_name}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.price}>{formatCurrency(item.unit_price)}</Text>
                  <Text style={styles.unit}>{item.unit}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>No materials found</Text></View>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray[50] },
  searchRow: { padding: 12, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray[200] },
  searchInput: { backgroundColor: Colors.gray[100], borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: Colors.gray[900] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  list: { padding: 12, gap: 12 },
  card: { backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.gray[200] },
  imagePlaceholder: { height: 120, backgroundColor: Colors.gray[100], alignItems: 'center', justifyContent: 'center' },
  imagePlaceholderText: { fontSize: 40 },
  cardBody: { padding: 14 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.gray[900] },
  categoryBadge: { backgroundColor: Colors.gray[100], borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  categoryText: { fontSize: 11, color: Colors.gray[600], textTransform: 'capitalize' },
  supplierName: { fontSize: 12, color: Colors.gray[500], marginTop: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 8 },
  price: { fontSize: 18, fontWeight: '700', color: Colors.gray[900] },
  unit: { fontSize: 12, color: Colors.gray[500] },
  emptyText: { fontSize: 15, color: Colors.gray[400] },
});
