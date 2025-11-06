/**
 * Dashboard Page (Placeholder)
 * Will be implemented in Day 3
 */

import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="mt-2 text-slate-600">Welcome back, {user?.name || user?.email}</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>🎉 Authentication Success!</CardTitle>
            <CardDescription>You have successfully logged in to the LMS Super Admin</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm font-medium text-green-900">Day 2 Complete!</p>
                <p className="mt-1 text-sm text-green-700">
                  Authentication flow is working perfectly. Dashboard UI will be implemented in Day 3.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="font-medium text-slate-900">User Information</h3>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Email:</dt>
                    <dd className="font-medium text-slate-900">{user?.email}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Name:</dt>
                    <dd className="font-medium text-slate-900">{user?.name || 'N/A'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Status:</dt>
                    <dd className="font-medium text-green-600">{user?.is_active ? 'Active' : 'Inactive'}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="font-medium text-blue-900">Next Steps (Day 3)</h3>
                <ul className="mt-2 space-y-1 text-sm text-blue-700">
                  <li>• Build main layout with sidebar and navbar</li>
                  <li>• Create dashboard with stats cards</li>
                  <li>• Implement instance list table</li>
                  <li>• Add recent activity timeline</li>
                  <li>• Create quick action buttons</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
