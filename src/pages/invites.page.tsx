/**
 * Invites Page
 * Manage admin invitations
 */

import { useState } from 'react';
import { Plus, Search, Trash2, Mail, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Types
type InviteStatus = 'pending' | 'accepted' | 'expired';

interface Invite {
  id: string;
  email: string;
  name: string;
  status: InviteStatus;
  token: string;
  expires_at: string;
  created_at: string;
  accepted_at?: string;
}

// Validation schema
const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
});

type InviteFormData = z.infer<typeof inviteSchema>;

export function InvitesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvite, setSelectedInvite] = useState<Invite | null>(null);
  const [isAddInviteOpen, setIsAddInviteOpen] = useState(false);
  const [isDeleteInviteOpen, setIsDeleteInviteOpen] = useState(false);

  // Mock data
  const invites: Invite[] = [
    {
      id: '1',
      email: 'newadmin@example.com',
      name: 'New Admin',
      status: 'pending',
      token: 'abc123token',
      expires_at: '2024-01-30T10:30:00Z',
      created_at: '2024-01-20T10:30:00Z',
    },
    {
      id: '2',
      email: 'accepted@example.com',
      name: 'Accepted User',
      status: 'accepted',
      token: 'def456token',
      expires_at: '2024-01-25T14:20:00Z',
      created_at: '2024-01-15T14:20:00Z',
      accepted_at: '2024-01-16T09:00:00Z',
    },
    {
      id: '3',
      email: 'expired@example.com',
      name: 'Expired Invite',
      status: 'expired',
      token: 'ghi789token',
      expires_at: '2024-01-10T09:15:00Z',
      created_at: '2024-01-03T09:15:00Z',
    },
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
  });

  const handleAddInvite = (data: InviteFormData) => {
    console.log('Send invite:', data);
    setIsAddInviteOpen(false);
    reset();
  };

  const handleDeleteInvite = () => {
    console.log('Delete invite:', selectedInvite?.id);
    setIsDeleteInviteOpen(false);
    setSelectedInvite(null);
  };

  const handleResendInvite = (invite: Invite) => {
    console.log('Resend invite:', invite.id);
  };

  const getStatusBadge = (status: InviteStatus) => {
    const variants = {
      pending: 'warning' as const,
      accepted: 'success' as const,
      expired: 'error' as const,
    };
    return variants[status];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const filteredInvites = invites.filter(
    (invite) =>
      searchQuery === '' ||
      invite.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invite.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Invites</h1>
          <p className="mt-2 text-slate-600">Manage admin invitations to the system</p>
        </div>
        <Button onClick={() => setIsAddInviteOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Send Invite
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Invites</p>
                <p className="text-2xl font-bold text-slate-900">{invites.length}</p>
              </div>
              <Mail className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {invites.filter((i) => i.status === 'pending').length}
                </p>
              </div>
              <Badge variant="warning">Pending</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Accepted</p>
                <p className="text-2xl font-bold text-green-600">
                  {invites.filter((i) => i.status === 'accepted').length}
                </p>
              </div>
              <Badge variant="success">Accepted</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search invites by email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Invites Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Invites ({filteredInvites.length})</CardTitle>
          <CardDescription>Manage pending and accepted invitations</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Invited</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvites.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500">
                    No invites found
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvites.map((invite) => (
                  <TableRow key={invite.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                          <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <p className="font-medium text-slate-900">{invite.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-900">{invite.name}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(invite.status)}>
                        {invite.status.charAt(0).toUpperCase() + invite.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{formatDate(invite.created_at)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{formatDate(invite.expires_at)}</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {invite.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleResendInvite(invite)}
                            title="Resend invitation"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedInvite(invite);
                            setIsDeleteInviteOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Placeholder */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing 1-{filteredInvites.length} of {filteredInvites.length}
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

      {/* Add Invite Dialog */}
      <Dialog open={isAddInviteOpen} onOpenChange={setIsAddInviteOpen}>
        <DialogContent onClose={() => setIsAddInviteOpen(false)}>
          <DialogHeader>
            <DialogTitle>Send Admin Invite</DialogTitle>
            <DialogDescription>
              Invite a new admin user to the system. They will receive an email with instructions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleAddInvite)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" required>
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" required>
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="John Doe"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> The invitation will expire in 7 days. The user will receive an
                email with activation instructions.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Mail className="mr-2 h-4 w-4" />
                Send Invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Invite Dialog */}
      <Dialog open={isDeleteInviteOpen} onOpenChange={setIsDeleteInviteOpen}>
        <DialogContent onClose={() => setIsDeleteInviteOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete Invite</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the invitation for "{selectedInvite?.email}"? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteInviteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteInvite}>
              Delete Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
