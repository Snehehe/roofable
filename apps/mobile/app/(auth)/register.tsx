import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';

type Role = 'contractor' | 'supplier';

export default function RegisterScreen() {
  const [role, setRole] = useState<Role>('contractor');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!fullName || !companyName || !email || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.'); return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { role, full_name: fullName, company_name: companyName } },
    });
    if (error || !data.user) {
      Alert.alert('Registration failed', error?.message ?? 'Unknown error');
      setLoading(false); return;
    }
    if (role === 'contractor') {
      await supabase.from('contractor_profiles').insert({ id: data.user.id, company_name: companyName });
      router.replace('/(contractor)');
    } else {
      await supabase.from('supplier_profiles').insert({ id: data.user.id, company_name: companyName });
      router.replace('/(supplier)');
    }
    setLoading(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      {/* Role toggle */}
      <View style={styles.roleRow}>
        {(['contractor', 'supplier'] as Role[]).map((r) => (
          <TouchableOpacity key={r} style={[styles.roleBtn, role === r && styles.roleBtnActive]} onPress={() => setRole(r)}>
            <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
              {r === 'contractor' ? '🔨 Contractor' : '🏪 Supplier'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {[
        { label: 'Full name', value: fullName, set: setFullName, placeholder: 'John Smith' },
        { label: 'Company name', value: companyName, set: setCompanyName, placeholder: role === 'contractor' ? 'Smith Roofing LLC' : 'ABC Supply' },
        { label: 'Email', value: email, set: setEmail, placeholder: 'you@company.com', email: true },
        { label: 'Password', value: password, set: setPassword, placeholder: 'Min. 8 characters', secure: true },
      ].map(({ label, value, set, placeholder, email, secure }) => (
        <View key={label}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={styles.input} value={value} onChangeText={set}
            placeholder={placeholder} placeholderTextColor={Colors.gray[400]}
            autoCapitalize="none" keyboardType={email ? 'email-address' : 'default'}
            secureTextEntry={secure}
          />
        </View>
      ))}

      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleRegister} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.linkContainer}>
        <Text style={styles.linkText}>Already have an account? <Text style={styles.link}>Sign in</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: Colors.white, padding: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.gray[900], marginBottom: 20 },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  roleBtn: { flex: 1, borderWidth: 2, borderColor: Colors.gray[200], borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  roleBtnActive: { borderColor: Colors.brand[500], backgroundColor: Colors.brand[50] },
  roleBtnText: { fontSize: 14, fontWeight: '500', color: Colors.gray[600] },
  roleBtnTextActive: { color: Colors.brand[700] },
  label: { fontSize: 13, fontWeight: '500', color: Colors.gray[700], marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.gray[300], borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: Colors.gray[900], marginBottom: 14 },
  button: { backgroundColor: Colors.brand[600], borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: Colors.white, fontSize: 15, fontWeight: '600' },
  linkContainer: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 13, color: Colors.gray[500] },
  link: { color: Colors.brand[600], fontWeight: '600' },
});
