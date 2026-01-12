/**
 * Monitor Page
 * Real-time server monitoring dashboard - similar to Adminium LMS
 */

import { useState, useMemo, useEffect } from 'react';
import { useMonitoring, useMonitoringStats, useRefreshAllMonitoring, useRefreshInstanceMonitoring } from '@/hooks/use-monitoring';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InstanceDetailModal } from '@/components/monitoring';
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
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';

export function MonitorPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const pageSize = 10;

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setCurrentPage(1); // Reset to first page when search changes
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch monitoring data
  const { data: monitoringData, isLoading, isError: isMonitoringError } = useMonitoring({ 
    page: currentPage, 
    page_size: pageSize,
    search: searchQuery 
  });
  const { data: stats, isError: isStatsError } = useMonitoringStats();
  const refreshAllMutation = useRefreshAllMonitoring();
  const refreshInstanceMutation = useRefreshInstanceMonitoring();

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
      title: 'Warning Servers',
      value: stats?.warning_servers?.toString() || '0',
      status: 'warning',
      icon: AlertTriangle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Offline Servers',
      value: stats?.offline_servers?.toString() || '0',
      status: 'error',
      icon: WifiOff,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Average Uptime',
      value: stats?.average_uptime ? `${stats.average_uptime.toFixed(1)}%` : '0%',
      status: 'good',
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Average CPU',
      value: stats?.average_cpu ? `${stats.average_cpu.toFixed(1)}%` : '0%',
      status: 'normal',
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Average Memory',
      value: stats?.average_memory ? `${stats.average_memory.toFixed(1)}%` : '0%',
      status: 'normal',
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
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
    if (status === 'online') {
      return <Wifi className="h-4 w-4 text-green-600" />;
    } else if (status === 'warning') {
      return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    } else {
      return <WifiOff className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'online') return 'bg-green-500';
    if (status === 'warning') return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  const getStatusBadgeVariant = (status: string): 'success' | 'warning' | 'error' => {
    if (status === 'online') return 'success';
    if (status === 'warning') return 'warning';
    return 'error';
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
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
              <div className={`text-2xl font-bold ${isStatsError ? 'text-slate-400' : stat.color}`}>
                {isStatsError ? '-' : stat.value}
              </div>
              {isStatsError && (
                <p className="text-xs text-slate-400 mt-1">Data unavailable</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Server Instances Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <span>Server Instances</span>
              </CardTitle>
              <CardDescription>
                Real-time monitoring of all school server instances
              </CardDescription>
            </div>
            
            {/* Search Input */}
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or IP address..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-3 text-slate-600">Loading monitoring data...</span>
            </div>
          ) : isMonitoringError ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <AlertTriangle className="h-12 w-12 mb-3 text-yellow-500" />
              <p className="text-lg font-medium text-slate-700">Unable to load monitoring data</p>
              <p className="text-sm mt-2">The backend monitoring service may not be running yet.</p>
              <p className="text-sm text-slate-400 mt-1">Data will appear once the monitoring worker starts collecting metrics.</p>
              <Button 
                onClick={() => refreshAllMutation.mutate()} 
                variant="outline" 
                size="sm"
                className="mt-4"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          ) : serverInstances.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Server className="h-12 w-12 mb-3 text-slate-300" />
              <p className="text-lg font-medium text-slate-700">No monitoring data available</p>
              <p className="text-sm mt-2">Monitoring data will appear here once instances are being monitored.</p>
              <p className="text-sm text-slate-400 mt-1">The background worker collects data every 5 minutes.</p>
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
                        <Badge variant={getStatusBadgeVariant(instance.status)}>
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
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => refreshInstanceMutation.mutate(instance.instance_id)}
                          disabled={refreshInstanceMutation.isPending}
                          title="Refresh this instance"
                        >
                          <RefreshCw className={`h-4 w-4 ${refreshInstanceMutation.isPending ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setSelectedInstanceId(instance.instance_id)}
                          title="View details"
                        >
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          
          {/* Pagination */}
          {!isLoading && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-slate-500">
                Showing {serverInstances.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}-
                {Math.min(currentPage * pageSize, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                
                {/* Page numbers */}
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className="w-9"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instance Detail Modal */}
      {selectedInstanceId && (
        <InstanceDetailModal
          instanceId={selectedInstanceId}
          onClose={() => setSelectedInstanceId(null)}
        />
      )}
    </div>
  );
}
