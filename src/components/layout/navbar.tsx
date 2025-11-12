/**
 * Navbar Component
 * Top navigation bar with notifications and profile
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, User, LogOut, Settings, Check, Trash2, ExternalLink, Loader2, CheckCheck } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { cn } from '@/lib/utils';
import { useNotificationsPanel, useUnreadCount, useMarkAsRead, useDeleteNotification, useMarkAllAsRead, useDeleteAllNotifications } from '@/hooks/use-notifications';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Notification } from '@/types/notification.types';

interface NavbarProps {
  isCollapsed: boolean;
}

export function Navbar({ isCollapsed }: NavbarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  // ✅ Fetch ONLY recent 15 notifications for panel (optimized)
  const { data: notifications = [], isLoading } = useNotificationsPanel();
  const { data: unreadCount = 0 } = useUnreadCount();
  const markAsReadMutation = useMarkAsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const markAllAsReadMutation = useMarkAllAsRead();
  const deleteAllNotificationsMutation = useDeleteAllNotifications();

  // Filter ONLY UNREAD notifications, sorted by newest
  const sortedNotifications = [...notifications]
    .filter((n: Notification) => !n.is_read) // ✅ Only show unread
    .sort((a: Notification, b: Notification) => {
      // Sort by date (newest first)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  // Show only unread notifications in panel

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    markAsReadMutation.mutate(id);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNotificationMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDeleteAll = () => {
    deleteAllNotificationsMutation.mutate();
    setShowDeleteAllDialog(false);
    setShowNotifications(false);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      info: '💡',
      success: '✅',
      warning: '⚠️',
      error: '❌',
    };
    return icons[type] || '💡';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
    <header
      className={cn(
        'fixed right-0 top-0 z-30 h-16 border-b border-slate-200 bg-white transition-all duration-300',
        isCollapsed ? 'left-16' : 'left-64'
      )}
    >
      <div className="flex h-full items-center justify-between px-6">
        {/* Left side - could add breadcrumbs here */}
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Dashboard</h2>
        </div>

        {/* Right side - Notifications & Profile */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 text-slate-600" />
              {/* Unread Count Badge */}
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 top-12 w-96 rounded-lg border border-slate-200 bg-white shadow-xl z-50">
                {/* Header */}
                <div className="border-b border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <p className="text-xs text-slate-500">{unreadCount} unread</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNotifications(false);
                        navigate('/notifications');
                      }}
                      className="text-xs"
                    >
                      View All
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                  {/* Action Buttons - Only show if there are unread notifications */}
                  {sortedNotifications.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllAsRead}
                        className="flex-1 text-xs"
                      >
                        <CheckCheck className="mr-1 h-3 w-3" />
                        Mark All Read
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowDeleteAllDialog(true)}
                        className="flex-1 text-xs text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete All
                      </Button>
                    </div>
                  )}
                </div>

                {/* Notifications List - Show ~3 visible, rest scrollable */}
                <div className="max-h-[280px] overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                      <span className="ml-2 text-sm text-slate-600">Loading...</span>
                    </div>
                  ) : sortedNotifications.length === 0 ? (
                    <div className="py-8 text-center">
                      <Bell className="mx-auto h-8 w-8 text-slate-300" />
                      <p className="mt-2 text-sm text-slate-500">No unread notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {sortedNotifications.map((notification: Notification) => (
                        <div
                          key={notification.id}
                          className={cn(
                            'p-4 transition-colors',
                            !notification.is_read ? 'bg-blue-50 hover:bg-blue-100' : 'bg-slate-50 hover:bg-slate-100'
                          )}
                        >
                          <div className="flex items-start gap-3">
                            {/* Icon */}
                            <div className={cn(
                              "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg",
                              notification.is_read ? 'bg-slate-200' : 'bg-white'
                            )}>
                              <span className="text-lg opacity-80">{getTypeIcon(notification.type)}</span>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className={cn(
                                  "text-sm font-medium truncate",
                                  notification.is_read ? 'text-slate-500' : 'text-slate-900'
                                )}>
                                  {notification.title}
                                </h4>
                                {!notification.is_read && (
                                  <span className="flex-shrink-0 h-2 w-2 rounded-full bg-blue-600" />
                                )}
                              </div>
                              <p className={cn(
                                "mt-1 text-xs line-clamp-2",
                                notification.is_read ? 'text-slate-400' : 'text-slate-600'
                              )}>
                                {notification.message}
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className={cn(
                                  "text-xs",
                                  notification.is_read ? 'text-slate-400' : 'text-slate-500'
                                )}>
                                  {formatTimestamp(notification.created_at)}
                                </span>
                                <div className="flex gap-1">
                                  {!notification.is_read && (
                                    <button
                                      onClick={(e) => handleMarkAsRead(notification.id, e)}
                                      className="rounded p-1 hover:bg-blue-200"
                                      title="Mark as read"
                                    >
                                      <Check className="h-3 w-3 text-blue-600" />
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => handleDelete(notification.id, e)}
                                    className="rounded p-1 hover:bg-red-100"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-3 w-3 text-red-600" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 overflow-hidden">
                {user?.profile_photo_url ? (
                  <img
                    src={user.profile_photo_url}
                    alt={user.name || 'Profile'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-white" />
                )}
              </div>
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium text-slate-900">{user?.name || 'Admin'}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
            </button>

            {/* Profile Menu Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 top-12 w-56 rounded-lg border border-slate-200 bg-white shadow-lg">
                <div className="border-b border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/profile');
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4" />
                    Profile Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

    {/* Delete All Confirmation Dialog */}
    <Dialog open={showDeleteAllDialog} onOpenChange={setShowDeleteAllDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete All Notifications</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete all notifications? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowDeleteAllDialog(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDeleteAll}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
