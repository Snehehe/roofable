import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { getInitials } from '@/lib/utils';

export default async function SupplierLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.user_metadata?.role !== 'supplier') redirect('/auth/login');

  const { data: profile } = await supabase
    .from('supplier_profiles')
    .select('company_name')
    .eq('id', user.id)
    .single();

  const companyName = profile?.company_name ?? 'My Company';
  const fullName = user.user_metadata?.full_name ?? user.email ?? '';

  return (
    <DashboardShell role="supplier" companyName={companyName} userInitials={getInitials(fullName)}>
      {children}
    </DashboardShell>
  );
}
