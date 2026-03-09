import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { getInitials } from '@/lib/utils';

export default async function ContractorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.user_metadata?.role !== 'contractor') redirect('/auth/login');

  const { data: profile } = await supabase
    .from('contractor_profiles')
    .select('company_name')
    .eq('id', user.id)
    .single();

  const companyName = profile?.company_name ?? 'My Company';
  const fullName = user.user_metadata?.full_name ?? user.email ?? '';

  return (
    <DashboardShell role="contractor" companyName={companyName} userInitials={getInitials(fullName)}>
      {children}
    </DashboardShell>
  );
}
