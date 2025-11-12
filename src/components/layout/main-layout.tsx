/**
 * Main Layout Component
 * Main application layout with sidebar and navbar
 */

import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { getCurrentUser } from '@/api/auth.service';

export function MainLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user, setUser } = useAuthStore();

  // Fetch user data on mount if not already loaded
  useEffect(() => {
    const fetchUser = async () => {
      if (!user) {
        try {
          const response = await getCurrentUser();
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch user profile:', error);
        }
      }
    };

    fetchUser();
  }, [user, setUser]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />

      {/* Navbar */}
      <Navbar isCollapsed={isSidebarCollapsed} />

      {/* Main Content */}
      <main
        className={cn(
          'pt-16 transition-all duration-300',
          isSidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
