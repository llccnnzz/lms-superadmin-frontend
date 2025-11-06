/**
 * Monitor Page
 * Activity logs and system monitoring
 */

import { useState } from 'react';
import { Activity, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

type LogType = 'info' | 'success' | 'warning' | 'error';

interface ActivityLog {
  id: string;
  type: LogType;
  action: string;
  user: string;
  instance?: string;
  timestamp: string;
  details?: string;
}

export function MonitorPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<LogType | 'all'>('all');

  // Mock data
  const logs: ActivityLog[] = [
    {
      id: '1',
      type: 'success',
      action: 'Instance Created',
      user: 'Admin User',
      instance: 'School A',
      timestamp: '2024-01-20T10:30:00Z',
      details: 'New instance successfully created and deployed',
    },
    {
      id: '2',
      type: 'info',
      action: 'Course Assigned',
      user: 'Admin User',
      instance: 'School B',
      timestamp: '2024-01-20T10:15:00Z',
      details: 'Mathematics 101 assigned to instance',
    },
    {
      id: '3',
      type: 'warning',
      action: 'Health Check Failed',
      user: 'System',
      instance: 'School C',
      timestamp: '2024-01-20T09:45:00Z',
      details: 'Instance health check returned warning status',
    },
    {
      id: '4',
      type: 'error',
      action: 'Installation Failed',
      user: 'System',
      instance: 'School D',
      timestamp: '2024-01-20T09:30:00Z',
      details: 'Laravel installation failed due to SSH connection timeout',
    },
    {
      id: '5',
      type: 'info',
      action: 'User Invited',
      user: 'Admin User',
      timestamp: '2024-01-20T09:00:00Z',
      details: 'New admin user invited to the system',
    },
  ];

  const getTypeBadge = (type: LogType) => {
    const variants = {
      info: 'default' as const,
      success: 'success' as const,
      warning: 'warning' as const,
      error: 'error' as const,
    };
    return variants[type];
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = searchQuery
      ? log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.instance && log.instance.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
    
    const matchesFilter = filterType === 'all' || log.type === filterType;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Monitor</h1>
          <p className="mt-2 text-slate-600">System activity logs and monitoring</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Logs
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Events</p>
                <p className="text-2xl font-bold text-slate-900">{logs.length}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Success</p>
                <p className="text-2xl font-bold text-green-600">
                  {logs.filter((l) => l.type === 'success').length}
                </p>
              </div>
              <Badge variant="success">✓</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Warnings</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {logs.filter((l) => l.type === 'warning').length}
                </p>
              </div>
              <Badge variant="warning">⚠</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Errors</p>
                <p className="text-2xl font-bold text-red-600">
                  {logs.filter((l) => l.type === 'error').length}
                </p>
              </div>
              <Badge variant="error">✕</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Input
                placeholder="Search logs by action, user, or instance..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                All
              </Button>
              <Button
                variant={filterType === 'info' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('info')}
              >
                Info
              </Button>
              <Button
                variant={filterType === 'success' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('success')}
              >
                Success
              </Button>
              <Button
                variant={filterType === 'warning' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('warning')}
              >
                Warning
              </Button>
              <Button
                variant={filterType === 'error' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('error')}
              >
                Error
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Logs ({filteredLogs.length})</CardTitle>
          <CardDescription>Recent system activities and events</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Instance</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500">
                    No logs found
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge variant={getTypeBadge(log.type)}>{log.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-slate-900">{log.action}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-900">{log.user}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{log.instance || '-'}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{formatTimestamp(log.timestamp)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-500">{log.details}</p>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Placeholder */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing 1-{filteredLogs.length} of {filteredLogs.length}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
