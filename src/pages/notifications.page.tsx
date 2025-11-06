/**
 * Notifications Page
 * Full page for viewing and managing all notifications
 */

import { useState } from 'react';
import { Bell, Check, Trash2, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type NotificationType = 'info' | 'success' | 'warning' | 'error';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
}

export function NotificationsPage() {
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'read'>('all');

  // Mock data
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'New Instance Created',
      message: 'School A has been successfully created and deployed',
      type: 'success',
      is_read: false,
      created_at: '2024-01-20T10:30:00Z',
    },
    {
      id: '2',
      title: 'Course Assigned',
      message: 'Mathematics 101 has been assigned to School B',
      type: 'info',
      is_read: false,
      created_at: '2024-01-20T10:15:00Z',
    },
    {
      id: '3',
      title: 'Health Check Warning',
      message: 'School C health check returned a warning status',
      type: 'warning',
      is_read: true,
      created_at: '2024-01-20T09:45:00Z',
    },
    {
      id: '4',
      title: 'Installation Failed',
      message: 'Laravel installation failed for School D due to SSH timeout',
      type: 'error',
      is_read: true,
      created_at: '2024-01-20T09:30:00Z',
    },
    {
      id: '5',
      title: 'User Invited',
      message: 'New admin user has been invited to the system',
      type: 'info',
      is_read: true,
      created_at: '2024-01-20T09:00:00Z',
    },
  ]);

  const getTypeBadge = (type: NotificationType) => {
    const variants = {
      info: 'default' as const,
      success: 'success' as const,
      warning: 'warning' as const,
      error: 'error' as const,
    };
    return variants[type];
  };

  const getTypeIcon = (type: NotificationType) => {
    const icons = {
      info: '💡',
      success: '✅',
      warning: '⚠️',
      error: '❌',
    };
    return icons[type];
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleDeleteAll = () => {
    if (confirm('Are you sure you want to delete all notifications?')) {
      setNotifications([]);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === 'unread') return !n.is_read;
    if (filterType === 'read') return n.is_read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-2 text-slate-600">
            {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllAsRead}>
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark All Read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleDeleteAll}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete All
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total</p>
                <p className="text-2xl font-bold text-slate-900">{notifications.length}</p>
              </div>
              <Bell className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Unread</p>
                <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
              </div>
              <Badge variant="default">{unreadCount}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Read</p>
                <p className="text-2xl font-bold text-slate-600">
                  {notifications.length - unreadCount}
                </p>
              </div>
              <Check className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button
          variant={filterType === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('all')}
        >
          All ({notifications.length})
        </Button>
        <Button
          variant={filterType === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('unread')}
        >
          Unread ({unreadCount})
        </Button>
        <Button
          variant={filterType === 'read' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('read')}
        >
          Read ({notifications.length - unreadCount})
        </Button>
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications ({filteredNotifications.length})</CardTitle>
          <CardDescription>Your recent system notifications</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell className="mx-auto h-12 w-12 text-slate-300" />
              <p className="mt-4 text-slate-500">No notifications found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`rounded-lg border p-4 transition-colors ${
                    notification.is_read
                      ? 'border-slate-200 bg-white'
                      : 'border-blue-200 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-1 items-start gap-3">
                      {/* Icon */}
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white">
                        <span className="text-2xl">{getTypeIcon(notification.type)}</span>
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className={`font-medium ${notification.is_read ? 'text-slate-900' : 'text-blue-900'}`}>
                            {notification.title}
                          </h3>
                          {!notification.is_read && (
                            <span className="h-2 w-2 flex-shrink-0 rounded-full bg-blue-600" />
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                        <div className="mt-2 flex items-center gap-3">
                          <Badge variant={getTypeBadge(notification.type)} className="text-xs">
                            {notification.type}
                          </Badge>
                          <span className="text-xs text-slate-500">
                            {formatTimestamp(notification.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {!notification.is_read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(notification.id)}
                          title="Mark as read"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(notification.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
