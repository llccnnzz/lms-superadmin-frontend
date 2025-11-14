/**
 * Sidebar Component
 * Main navigation sidebar
 */

import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Server,
  BookOpen,
  Activity,
  Users,
  Mail,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const navigationItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Instances',
    href: '/instances',
    icon: Server,
  },
  {
    title: 'Bank Course',
    href: '/bank-course',
    icon: BookOpen,
  },
  {
    title: 'Server Monitoring',
    href: '/monitor',
    icon: Activity,
  },
  {
    title: 'Access Control',
    href: '/access-control',
    icon: Users,
  },
  {
    title: 'Invites',
    href: '/invites',
    icon: Mail,
  },
];

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-slate-200 bg-white transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-3">
              <img 
                src="/lms-logo.png" 
                alt="LMS Logo" 
                className="h-10 w-auto"
              />
              <span className="font-semibold text-slate-900">LMS Superadmin</span>
            </div>
            <button
              onClick={onToggle}
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100"
              aria-label="Toggle sidebar"
            >
              <ChevronLeft className="h-5 w-5 text-slate-600 transition-transform" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggle}
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft className="h-5 w-5 text-slate-600 transition-transform rotate-180" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="space-y-1 p-4">
        {navigationItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span>{item.title}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
