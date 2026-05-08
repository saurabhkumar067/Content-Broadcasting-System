'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Upload, FileText, CheckSquare, Files,
  LogOut, Menu, X, Radio, GraduationCap, ChevronRight,
} from 'lucide-react';

const teacherNav = [
  { href: '/teacher',           label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/teacher/upload',    label: 'Upload Content', icon: Upload },
  { href: '/teacher/my-content',label: 'My Content',   icon: FileText },
];

const principalNav = [
  { href: '/principal',              label: 'Dashboard',      icon: LayoutDashboard },
  { href: '/principal/pending',      label: 'Pending Approvals', icon: CheckSquare },
  { href: '/principal/all-content',  label: 'All Content',    icon: Files },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = user?.role === 'teacher' ? teacherNav : principalNav;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-surface-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center shadow-brand">
            <Radio className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm leading-none">BroadcastEd</p>
            <p className="text-xs text-slate-500 mt-0.5 capitalize">{user?.role} Portal</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                active
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20'
                  : 'text-slate-400 hover:bg-surface-800 hover:text-white'
              )}
            >
              <Icon className={cn('w-4 h-4 flex-shrink-0', active ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300')} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 text-brand-500" />}
            </Link>
          );
        })}
      </nav>

      {/* User profile */}
      <div className="px-3 pb-4 border-t border-surface-700/60 pt-4 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-800/50">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold font-display flex-shrink-0">
            {user?.avatar || user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-400/5 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-surface-900 border-b border-surface-700/60 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center shadow-brand">
            <Radio className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-bold text-white text-sm">BroadcastEd</span>
        </div>
        <button onClick={() => setOpen(!open)} className="text-slate-400 hover:text-white p-1">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-30 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-64 bg-surface-900 border-r border-surface-700/60 mt-14 overflow-y-auto">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col w-60 bg-surface-900 border-r border-surface-700/60 h-screen sticky top-0 flex-shrink-0 overflow-y-auto">
        <SidebarContent />
      </div>
    </>
  );
}
