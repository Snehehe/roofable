'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

interface SidebarProps {
  role: 'contractor' | 'supplier';
  companyName: string;
  userInitials: string;
}

const contractorNav: NavItem[] = [
  { href: '/contractor/dashboard', label: 'Dashboard', icon: '⊞' },
  { href: '/contractor/catalog', label: 'Browse Catalog', icon: '🔍' },
  { href: '/contractor/quotes', label: 'Quotes', icon: '📋' },
  { href: '/contractor/orders', label: 'Orders', icon: '📦' },
  { href: '/contractor/suppliers', label: 'Suppliers', icon: '🏪' },
  { href: '/contractor/settings', label: 'Settings', icon: '⚙️' },
];

const supplierNav: NavItem[] = [
  { href: '/supplier/dashboard', label: 'Dashboard', icon: '⊞' },
  { href: '/supplier/listings', label: 'My Listings', icon: '📝' },
  { href: '/supplier/quotes', label: 'Quote Requests', icon: '📋' },
  { href: '/supplier/orders', label: 'Orders', icon: '📦' },
  { href: '/supplier/payouts', label: 'Payouts', icon: '💰' },
  { href: '/supplier/settings', label: 'Settings', icon: '⚙️' },
];

export function Sidebar({ role, companyName, userInitials }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = role === 'contractor' ? contractorNav : supplierNav;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/auth/login');
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-gray-900 flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-gray-800">
        <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center">
          <span className="text-sm font-bold text-white">R</span>
        </div>
        <span className="text-lg font-bold text-white">Roofable</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-gray-800 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-brand-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">{userInitials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{companyName}</p>
            <p className="text-xs text-gray-400 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
