/**
 * Instances Page
 * Manage LMS instances with CRUD operations
 */

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, Server, Loader2 } from 'lucide-react';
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
import type { Instance } from '@/types';
import { useInstances, useCreateInstance, useUpdateInstance, useDeleteInstance } from '@/hooks/use-instances';

// Validation schemas
const instanceSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  ip_address: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, 'Invalid IP address format'),
  ssh_username: z.string().min(2, 'SSH username is required'),
  ssh_private_key: z.string().min(10, 'SSH private key is required'),
  ssh_port: z.number().min(1).max(65535).optional(),
});

type InstanceFormData = z.infer<typeof instanceSchema>;

export function InstancesPage() {
  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [page] = useState(1);
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // ✅ REAL API CALLS
  const { data: instancesData, isLoading } = useInstances({
    page,
    page_size: 10,
    search: searchQuery,
  });
  const createMutation = useCreateInstance();
  const updateMutation = useUpdateInstance();
  const deleteMutation = useDeleteInstance();

  const instances = instancesData?.data || [];

  // Form for add/edit
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InstanceFormData>({
    resolver: zodResolver(instanceSchema),
  });

  // ✅ REAL API HANDLERS
  const handleAddInstance = async (data: InstanceFormData) => {
    await createMutation.mutateAsync(data);
    setIsAddDialogOpen(false);
    reset();
  };

  const handleEditInstance = async (data: InstanceFormData) => {
    if (!selectedInstance) return;
    await updateMutation.mutateAsync({ id: selectedInstance.id, data });
    setIsEditDialogOpen(false);
    reset();
  };

  const handleDeleteInstance = async () => {
    if (!selectedInstance) return;
    await deleteMutation.mutateAsync(selectedInstance.id);
    setIsDeleteDialogOpen(false);
    setSelectedInstance(null);
  };

  const openEditDialog = (instance: Instance) => {
    setSelectedInstance(instance);
    setIsEditDialogOpen(true);
    reset({
      name: instance.name,
      address: instance.address,
      ip_address: instance.ip_address,
      ssh_username: instance.ssh_username,
      ssh_port: instance.ssh_port,
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      online: 'success' as const,
      offline: 'error' as const,
      installing: 'warning' as const,
    };
    return variants[status as keyof typeof variants] || 'secondary';
  };

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Instances</h1>
          <p className="mt-2 text-slate-600">Manage your LMS instances and schools</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Instance
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search instances by name, address, or IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instances Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Instances ({instances.length})</CardTitle>
          <CardDescription>Manage and monitor your LMS instances</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Uptime</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                  </TableCell>
                </TableRow>
              ) : instances.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500">
                    No instances found
                  </TableCell>
                </TableRow>
              ) : (
                instances.map((instance) => (
                  <TableRow key={instance.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                          <Server className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{instance.name}</p>
                          <p className="text-sm text-slate-500">{instance.ssh_username}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-900">{instance.address}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-mono text-sm text-slate-900">{instance.ip_address}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(instance.status)}>
                        {getStatusLabel(instance.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-900">{instance.stats_uptime?.toFixed(1)}%</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(instance)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedInstance(instance);
                            setIsDeleteDialogOpen(true);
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

          {/* Pagination - Placeholder */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">Showing 1-{instances.length} of {instances.length}</p>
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

      {/* Add Instance Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent onClose={() => setIsAddDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>Add New Instance</DialogTitle>
            <DialogDescription>Create a new LMS instance for a school</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleAddInstance)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" required>School Name</Label>
              <Input
                id="name"
                placeholder="Enter school name"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" required>Address</Label>
              <Input
                id="address"
                placeholder="Enter school address"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ip_address" required>IP Address</Label>
                <Input
                  id="ip_address"
                  placeholder="192.168.1.1"
                  error={errors.ip_address?.message}
                  {...register('ip_address')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ssh_port">SSH Port</Label>
                <Input
                  id="ssh_port"
                  type="number"
                  placeholder="22"
                  defaultValue={22}
                  error={errors.ssh_port?.message}
                  {...register('ssh_port', { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ssh_username" required>SSH Username</Label>
              <Input
                id="ssh_username"
                placeholder="root or admin"
                error={errors.ssh_username?.message}
                {...register('ssh_username')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ssh_private_key" required>SSH Private Key</Label>
              <textarea
                id="ssh_private_key"
                rows={4}
                placeholder="-----BEGIN RSA PRIVATE KEY-----..."
                className="w-full rounded-lg border border-slate-200 p-2 text-sm focus:ring-2 focus:ring-blue-600"
                {...register('ssh_private_key')}
              />
              {errors.ssh_private_key && (
                <p className="text-sm text-red-600">{errors.ssh_private_key.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Instance</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Instance Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent onClose={() => setIsEditDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>Edit Instance</DialogTitle>
            <DialogDescription>Update instance information</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleEditInstance)} className="space-y-4">
            {/* Same form fields as Add */}
            <div className="space-y-2">
              <Label htmlFor="edit-name" required>School Name</Label>
              <Input
                id="edit-name"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-address" required>Address</Label>
              <Input
                id="edit-address"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-ip" required>IP Address</Label>
                <Input
                  id="edit-ip"
                  error={errors.ip_address?.message}
                  {...register('ip_address')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-port">SSH Port</Label>
                <Input
                  id="edit-port"
                  type="number"
                  error={errors.ssh_port?.message}
                  {...register('ssh_port', { valueAsNumber: true })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent onClose={() => setIsDeleteDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete Instance</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedInstance?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteInstance}
            >
              Delete Instance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
