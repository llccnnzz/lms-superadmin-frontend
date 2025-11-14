/**
 * Instance Detail Modal
 * Shows detailed monitoring information with historical charts
 */

import { useInstanceMonitoring } from '@/hooks/use-monitoring';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, Wifi, WifiOff, AlertTriangle, Activity, Server, HardDrive, Cpu } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface Props {
  instanceId: string;
  onClose: () => void;
}

export function InstanceDetailModal({ instanceId, onClose }: Props) {
  const { data: monitoring, isLoading } = useInstanceMonitoring(instanceId);

  const getStatusIcon = (status: string) => {
    if (status === 'online') return <Wifi className="h-5 w-5 text-green-600" />;
    if (status === 'warning') return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
    return <WifiOff className="h-5 w-5 text-red-600" />;
  };

  const getStatusBadgeVariant = (status: string): 'success' | 'warning' | 'error' => {
    if (status === 'online') return 'success';
    if (status === 'warning') return 'warning';
    return 'error';
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Transform history data for charts
  const chartData = monitoring?.history.map((point) => ({
    time: formatTimestamp(point.timestamp),
    cpu: Number(point.cpu_usage.toFixed(1)),
    memory: Number(point.memory_usage.toFixed(1)),
    disk: Number(point.disk_usage.toFixed(1)),
  })) || [];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Server className="h-6 w-6 text-blue-600" />
            {monitoring?.instance_name || 'Instance Details'}
          </DialogTitle>
          <DialogDescription>
            Real-time monitoring data and 24-hour historical trends
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-slate-600">Loading monitoring data...</span>
          </div>
        ) : monitoring ? (
          <div className="space-y-6">
            {/* Instance Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
              <div>
                <p className="text-sm text-slate-600">IP Address</p>
                <p className="font-medium text-slate-900">
                  <code className="text-sm bg-white px-2 py-1 rounded border">
                    {monitoring.ip_address}
                  </code>
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Status</p>
                <div className="mt-1">
                  <Badge variant={getStatusBadgeVariant(monitoring.status)}>
                    {getStatusIcon(monitoring.status)}
                    <span className="ml-1 capitalize">{monitoring.status}</span>
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-600">Uptime</p>
                <p className="font-medium text-green-600">
                  {monitoring.uptime_percentage.toFixed(2)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Last Check</p>
                <p className="font-medium text-slate-900">
                  {new Date(monitoring.last_check_at).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Current Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-slate-600">CPU Usage</span>
                </div>
                <p className="text-3xl font-bold text-blue-600">
                  {monitoring.cpu_usage.toFixed(1)}%
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium text-slate-600">Memory Usage</span>
                </div>
                <p className="text-3xl font-bold text-purple-600">
                  {monitoring.memory_usage.toFixed(1)}%
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <HardDrive className="h-5 w-5 text-orange-600" />
                  <span className="text-sm font-medium text-slate-600">Disk Usage</span>
                </div>
                <p className="text-3xl font-bold text-orange-600">
                  {monitoring.disk_usage.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Historical Charts */}
            {chartData.length > 0 ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-600" />
                    24-Hour Resource Trends
                  </h3>
                  
                  {/* CPU Chart */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-slate-700 mb-2">CPU Usage (%)</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="cpu" 
                          stroke="#2563eb" 
                          name="CPU" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Memory Chart */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-slate-700 mb-2">Memory Usage (%)</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="memory" 
                          stroke="#9333ea" 
                          name="Memory" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Disk Chart */}
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-2">Disk Usage (%)</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="disk" 
                          stroke="#ea580c" 
                          name="Disk" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No historical data available yet</p>
                <p className="text-sm">Data will appear after the first monitoring cycle</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <Server className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No monitoring data available</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
