import { Sidebar } from './Sidebar';

interface DashboardShellProps {
  children: React.ReactNode;
  role: 'contractor' | 'supplier';
  companyName: string;
  userInitials: string;
}

export function DashboardShell({ children, role, companyName, userInitials }: DashboardShellProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar role={role} companyName={companyName} userInitials={userInitials} />
      <main className="flex-1 ml-60 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">{children}</div>
      </main>
    </div>
  );
}
