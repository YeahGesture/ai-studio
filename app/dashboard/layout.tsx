'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Code,
  Users,
  BarChart3,
  ListTodo,
} from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/pr-review', label: 'PR Review', icon: Code },
    { href: '/dashboard/team', label: 'Team', icon: Users },
    { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/dashboard/queue', label: 'Work Queue', icon: ListTodo },
  ];

  const isActive = (href: string, exact: boolean = false) => {
    if (exact) {
      return pathname === href;
    }
    return pathname?.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0] flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-[#00FF41]/20 bg-[#0A0A0A] flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-[#00FF41]/20">
          <h1 className="text-xl font-bold text-[#00FF41] font-mono">
            ⚡ AI Studio
          </h1>
          <p className="text-xs text-[#E0E0E0]/40 mt-1">Command Center</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-mono text-sm
                    ${
                      active
                        ? 'bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30 shadow-[0_0_10px_rgba(0,255,65,0.2)]'
                        : 'text-[#E0E0E0]/60 hover:text-[#E0E0E0] hover:bg-[#1A1A1A]'
                    }
                  `}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-[#00FF41]/20">
          <a
            href="/"
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#1A1A1A] border border-[#00FF41]/30 rounded text-sm text-[#00FF41] hover:bg-[#00FF41]/10 transition-colors"
          >
            ← Back to Chat
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>

      {/* Mobile: Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0A0A0A] border-t border-[#00FF41]/20 flex justify-around p-2 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex flex-col items-center gap-1 px-3 py-2 rounded
                ${active ? 'text-[#00FF41]' : 'text-[#E0E0E0]/60'}
              `}
            >
              <Icon size={20} />
              <span className="text-[10px]">{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
