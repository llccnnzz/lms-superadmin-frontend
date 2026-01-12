/**
 * Dashboard Page
 * Main dashboard with stats, instances, and quick actions
 */

import { Server, CheckCircle, XCircle, Clock, Plus, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatsCard } from '@/components/dashboard/stats-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDashboardStats, useRecentActivities } from '@/hooks/use-dashboard';
import { useInstances } from '@/hooks/use-instances';
import { formatTimeAgo } from '@/utils/date.utils';

export function DashboardPage() {
  const navigate = useNavigate();

  // ✅ REAL API CALLS
  const { data: statsData, isLoading: statsLoading } = useDashboardStats();
  const { data: instancesData, isLoading: instancesLoading } = useInstances({
    page: 1,
    page_size: 5,
  });
  const { data: activitiesData, isLoading: activitiesLoading } = useRecentActivities(10);

  const stats = statsData || {
    total_instances: 0,
    active_instances: 0,
    inactive_instances: 0,
    average_uptime: 0,
  };

  const recentInstances = instancesData?.data || [];
  const recentActivities = activitiesData?.activities || [];

  const getStatusBadge = (status: string) => {
    const styles = {
      online: 'bg-green-100 text-green-700',
      offline: 'bg-red-100 text-red-700',
      installing: 'bg-yellow-100 text-yellow-700',
    };
    return styles[status as keyof typeof styles] || styles.offline;
  };

  if (statsLoading || instancesLoading || activitiesLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">Overview of your LMS instances and activities</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Instances"
          value={stats.total_instances}
          icon={Server}
          description="All registered schools"
        />
        <StatsCard
          title="Active Instances"
          value={stats.active_instances}
          icon={CheckCircle}
          description="Currently online"
        />
        <StatsCard
          title="Inactive Instances"
          value={stats.inactive_instances}
          icon={XCircle}
          description="Offline or installing"
        />
        <StatsCard
          title="Avg Server Uptime"
          value={`${stats.average_uptime?.toFixed(1) || 0}%`}
          icon={Clock}
          description="Last 30 days"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Instances List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Instances</CardTitle>
              <CardDescription>Latest registered schools and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentInstances.map((instance) => (
                  <div
                    key={instance.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                        <Server className="h-5 w-5 text-slate-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{instance.name}</p>
                        <p className="text-sm text-slate-500">{instance.ip_address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium text-slate-900">
                          {instance.stats_uptime?.toFixed(1) || 'N/A'}%
                        </p>
                        <p className="text-xs text-slate-500">Uptime</p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusBadge(instance.status)}`}
                      >
                        {instance.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/instances')}
                >
                  View All Instances
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Timeline */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest 10 superadmin actions (scroll to see more)</CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivities.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No recent activities</p>
              ) : (
                <div 
                  className="max-h-[400px] overflow-y-auto pr-2 space-y-4"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#cbd5e1 #f1f5f9',
                  }}
                >
                  {recentActivities.map((activity, index) => (
                    <div key={activity.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 flex-shrink-0">
                          <div className="h-2 w-2 rounded-full bg-blue-600" />
                        </div>
                        {index !== recentActivities.length - 1 && (
                          <div className="flex-1 w-0.5 bg-slate-200 min-h-[40px]" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-medium text-slate-900">{activity.description}</p>
                        <p className="text-sm text-slate-500">by {activity.user_name}</p>
                        <p className="text-xs text-slate-400">{formatTimeAgo(activity.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button 
              variant="outline"
              className="h-24 flex-col gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600 transition-colors"
              onClick={() => navigate('/instances')}
            >
              <Plus className="h-6 w-6" />
              <span>Add Instance</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-24 flex-col gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600 transition-colors"
              onClick={() => navigate('/bank-course')}
            >
              <Plus className="h-6 w-6" />
              <span>Add Course</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-24 flex-col gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600 transition-colors"
              onClick={() => navigate('/bank-course')}
            >
              <Plus className="h-6 w-6" />
              <span>Add Quiz</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-24 flex-col gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-600 transition-colors"
              onClick={() => navigate('/invites')}
            >
              <Plus className="h-6 w-6" />
              <span>Add Operator</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
