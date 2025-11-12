/**
 * Monitor Page
 * Real-time server monitoring dashboard - similar to Adminium LMS
 */

import { useState, useMemo } from 'react';
import { useMonitoring, useMonitoringStats, useRefreshAllMonitoring } from '@/hooks/use-monitoring';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Activity,
  Server,
  Wifi,
  WifiOff,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from 'lucide-react';

export function MonitorPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch monitoring data
  const { data: monitoringData, isLoading } = useMonitoring({ page: currentPage, page_size: pageSize });
  const { data: stats } = useMonitoringStats();
  const refreshAllMutation = useRefreshAllMonitoring();

  const serverInstances = monitoringData?.data || [];
  const total = monitoringData?.meta?.total || 0;
  const totalPages = monitoringData?.meta?.total_pages || 1;

  const systemStats = useMemo(() => [
    {
      title: 'Total Servers',
      value: stats?.total_servers?.toString() || '0',
      status: 'normal',
      icon: Server,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Online Servers',
      value: stats?.online_servers?.toString() || '0',
      status: 'good',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Offline Servers',
      value: stats?.offline_servers?.toString() || '0',
      status: 'warning',
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Average Uptime',
      value: stats?.average_uptime ? `${stats.average_uptime.toFixed(1)}%` : '0%',
      status: 'good',
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ], [stats]);

  const handleRefresh = () => {
    refreshAllMutation.mutate();
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getStatusIcon = (status: string) => {
    return status === 'online' ? (
      <Wifi className="h-4 w-4 text-green-600" />
    ) : (
      <WifiOff className="h-4 w-4 text-red-600" />
    );
  };

  const getStatusColor = (status: string) => {
    return status === 'online' ? 'bg-green-500' : 'bg-red-500';
  };

  const getProgressBarColor = (value: string) => {
    const percent = parseFloat(value);
    if (percent > 80) return 'bg-red-500';
    if (percent > 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getUptimeColor = (uptime: string) => {
    const percent = parseFloat(uptime);
    if (percent > 99) return 'text-green-600';
    if (percent > 95) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">System Monitoring</h1>
          <p className="mt-2 text-slate-600">Real-time server monitoring dashboard</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshAllMutation.isPending}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshAllMutation.isPending ? 'animate-spin' : ''}`} />
          Refresh All
        </Button>
      </div>

      {/* System Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {systemStats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Server Instances Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <span>Server Instances</span>
          </CardTitle>
          <CardDescription>
            Real-time monitoring of all school server instances
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-3 text-slate-600">Loading monitoring data...</span>
            </div>
          ) : serverInstances.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-slate-500">
              No monitoring data available
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>School</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Uptime</TableHead>
                  <TableHead>Last Check</TableHead>
                  <TableHead>CPU</TableHead>
                  <TableHead>Memory</TableHead>
                  <TableHead>Disk</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serverInstances.map((instance) => (
                  <TableRow key={instance.id}>
                    <TableCell>
                      <p className="font-medium text-slate-900">{instance.instance_name}</p>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-slate-100 px-2 py-1 rounded">
                        {instance.ip_address}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(instance.status)}`} />
                        <Badge
                          variant={instance.status === 'online' ? 'success' : 'error'}
                        >
                          {getStatusIcon(instance.status)}
                          <span className="ml-1 capitalize">{instance.status}</span>
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium ${getUptimeColor(`${instance.uptime_percentage}%`)}`}>
                        {instance.uptime_percentage.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-600">
                        {formatTimeAgo(instance.last_check_at)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getProgressBarColor(`${instance.cpu_usage}%`)}`}
                            style={{ width: `${instance.cpu_usage}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600 w-10 text-right">{instance.cpu_usage.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getProgressBarColor(`${instance.memory_usage}%`)}`}
                            style={{ width: `${instance.memory_usage}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600 w-10 text-right">{instance.memory_usage.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getProgressBarColor(`${instance.disk_usage}%`)}`}
                            style={{ width: `${instance.disk_usage}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600 w-10 text-right">{instance.disk_usage.toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" title="Refresh this instance">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" title="View logs">
                          View Logs
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
