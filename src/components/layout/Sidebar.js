import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  LayoutDashboard, Upload, FileText, CheckSquare, List,
  LogOut, Tv, Menu, X, ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/helpers';
import { useState } from 'react';

const TEACHER_NAV = [
  { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/teacher/upload', label: 'Upload Content', icon: Upload },
  { href: '/teacher/my-content', label: 'My Content', icon: FileText },
];

const PRINCIPAL_NAV = [
  { href: '/principal/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/principal/pending', label: 'Pending Approval', icon: CheckSquare },
  { href: '/principal/all-content', label: 'All Content', icon: List },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === 'principal' ? PRINCIPAL_NAV : TEACHER_NAV;

  const NavLinks = () => (
    <>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = router.pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
              'transition-all duration-150 group',
              active
                ? 'bg-ink-900 text-white'
                : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'
            )}
          >
            <Icon size={17} />
            {label}
            {active && <ChevronRight size={14} className="ml-auto" />}
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-40 md:hidden bg-white border border-ink-200 rounded-lg p-2 shadow-sm"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={20} className="text-ink-700" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-900/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-white border-r border-ink-100',
          'flex flex-col z-40 transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-ink-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
              <Tv size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-ink-900 tracking-tight">
              EduBroadcast
            </span>
          </div>
          <button
            className="md:hidden text-ink-400 hover:text-ink-700"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* User info */}
        <div className="px-5 py-4 border-b border-ink-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-ink-900 flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {user?.name?.[0] || '?'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900 truncate">{user?.name}</p>
              <p className="text-xs text-ink-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          <NavLinks />
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-ink-100">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-ink-500 hover:bg-rose-50 hover:text-rose-600 transition-all"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
