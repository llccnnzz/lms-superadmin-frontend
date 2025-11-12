/**
 * Invites Page
 * Manage admin invitations
 */

import { useState, useMemo } from 'react';
import { Plus, Search, Trash2, Mail, RefreshCw, Loader2, ChevronLeft, ChevronRight, Edit } from 'lucide-react';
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
import { useInvites, useCreateInvite, useResendInvite, useUpdateInvite, useDeleteInvite } from '@/hooks/use-invites';
import type { Invite, InviteStatus } from '@/types/invite.types';
import { useDebounce } from '@/hooks/use-debounce';

// Invitation form validation

// Validation schema
const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
});

type InviteFormData = z.infer<typeof inviteSchema>;

export function InvitesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvite, setSelectedInvite] = useState<Invite | null>(null);
  const [isAddInviteOpen, setIsAddInviteOpen] = useState(false);
  const [isEditInviteOpen, setIsEditInviteOpen] = useState(false);
  const [isDeleteInviteOpen, setIsDeleteInviteOpen] = useState(false);
  
  const pageSize = 10;
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch invites with real API
  const { data: invitesData, isLoading, error } = useInvites({
    page: currentPage,
    page_size: pageSize,
    search: debouncedSearch,
  });

  // Memoize invites to prevent unnecessary re-renders
  const invites = useMemo(() => invitesData?.data || [], [invitesData?.data]);
  const totalPages = invitesData?.meta?.total_pages || 1;
  const total = invitesData?.meta?.total || 0;

  // Mutations
  const createInviteMutation = useCreateInvite();
  const resendInviteMutation = useResendInvite();
  const updateInviteMutation = useUpdateInvite();
  const deleteInviteMutation = useDeleteInvite();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    formState: { errors: errorsEdit },
    reset: resetEdit,
    setValue: setValueEdit,
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
  });

  const handleAddInvite = async (data: InviteFormData) => {
    await createInviteMutation.mutateAsync(data);
    setIsAddInviteOpen(false);
    reset();
  };

  const handleEditInvite = async (data: InviteFormData) => {
    if (selectedInvite?.id) {
      await updateInviteMutation.mutateAsync({ id: selectedInvite.id, ...data });
    }
    setIsEditInviteOpen(false);
    setSelectedInvite(null);
    resetEdit();
  };

  const openEditDialog = (invite: Invite) => {
    setSelectedInvite(invite);
    setValueEdit('email', invite.email);
    setValueEdit('name', invite.name);
    setIsEditInviteOpen(true);
  };

  const handleDeleteInvite = async () => {
    if (selectedInvite?.id) {
      await deleteInviteMutation.mutateAsync(selectedInvite.id);
    }
    setIsDeleteInviteOpen(false);
    setSelectedInvite(null);
  };

  const handleResendInvite = async (invite: Invite) => {
    await resendInviteMutation.mutateAsync(invite.id);
  };

  const getStatusBadge = (status: InviteStatus) => {
    const config = {
      pending: { variant: 'warning' as const, label: 'Pending' },
      accepted: { variant: 'success' as const, label: 'Accepted' },
      expired: { variant: 'error' as const, label: 'Expired' },
    };
    return config[status];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Stats
  const stats = useMemo(() => ({
    total: total,
    pending: invites.filter((i) => i.status === 'pending').length,
    accepted: invites.filter((i) => i.status === 'accepted').length,
    expired: invites.filter((i) => i.status === 'expired').length,
  }), [invites, total]);

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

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
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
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
                  {stats.pending}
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
                  {stats.accepted}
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
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Invites Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Invites ({total})</CardTitle>
          <CardDescription>Manage pending and accepted invitations</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="mt-2 text-sm text-slate-500">Loading invites...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-red-600 text-center">
                <p className="font-semibold">Error loading invites</p>
                <p className="text-sm mt-1">{error?.message || 'Unknown error'}</p>
              </div>
            </div>
          ) : invites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">No invites found</h3>
              <p className="mt-2 text-sm text-slate-600">
                {searchQuery ? 'Try adjusting your search query' : 'Get started by sending your first invitation'}
              </p>
              {!searchQuery && (
                <Button className="mt-4" onClick={() => setIsAddInviteOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Send Invite
                </Button>
              )}
            </div>
          ) : (
            <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Invited By</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invites.map((invite) => (
                  <TableRow key={invite.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                          <Mail className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{invite.name}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-900">{invite.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(invite.status).variant}>
                        {getStatusBadge(invite.status).label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">
                        {invite.creator?.name || 'Unknown'}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{formatDate(invite.created_at)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{formatDate(invite.expires_at)}</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {invite.status === 'expired' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleResendInvite(invite)}
                            title="Resend invitation"
                            disabled={resendInviteMutation.isPending}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        )}
                        {invite.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(invite)}
                            title="Edit invitation"
                          >
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedInvite(invite);
                            setIsDeleteInviteOpen(true);
                          }}
                          title="Delete invitation"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {invites.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}-
              {Math.min(currentPage * pageSize, total)} of {total}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1 || isLoading}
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
                      disabled={isLoading}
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
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || isLoading}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
            </>  
          )}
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

      {/* Edit Invite Dialog */}
      <Dialog open={isEditInviteOpen} onOpenChange={setIsEditInviteOpen}>
        <DialogContent onClose={() => setIsEditInviteOpen(false)}>
          <DialogHeader>
            <DialogTitle>Edit Invite</DialogTitle>
            <DialogDescription>
              Update the email address or name for this invitation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitEdit(handleEditInvite)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-email" required>
                Email
              </Label>
              <Input
                id="edit-email"
                type="email"
                placeholder="admin@example.com"
                error={errorsEdit.email?.message}
                {...registerEdit('email')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-name" required>
                Full Name
              </Label>
              <Input
                id="edit-name"
                placeholder="John Doe"
                error={errorsEdit.name?.message}
                {...registerEdit('name')}
              />
            </div>

            <div className="rounded-lg bg-yellow-50 p-3">
              <p className="text-sm text-yellow-900">
                <strong>Note:</strong> Updating the invite will not resend the email. The user can still use
                the original invitation link.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Edit className="mr-2 h-4 w-4" />
                Update Invite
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
