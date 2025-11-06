/**
 * Access Control Page
 * Manage user instances (school admins) per instance
 */

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, Server, User } from 'lucide-react';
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
interface Instance {
  id: string;
  name: string;
  address: string;
  users: UserInstance[];
}

interface UserInstance {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

// Validation schema
const userInstanceSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  role: z.string().default('admin'),
});

type UserInstanceFormData = z.infer<typeof userInstanceSchema>;

export function AccessControlPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserInstance | null>(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);

  // Mock data
  const instances: Instance[] = [
    {
      id: '1',
      name: 'School A',
      address: '123 Main St, City',
      users: [
        {
          id: 'u1',
          email: 'admin@schoola.com',
          name: 'John Doe',
          role: 'admin',
          is_active: true,
          created_at: '2024-01-15T10:30:00Z',
        },
        {
          id: 'u2',
          email: 'operator@schoola.com',
          name: 'Jane Smith',
          role: 'operator',
          is_active: true,
          created_at: '2024-01-16T14:20:00Z',
        },
      ],
    },
    {
      id: '2',
      name: 'School B',
      address: '456 Oak Ave, Town',
      users: [
        {
          id: 'u3',
          email: 'admin@schoolb.com',
          name: 'Bob Wilson',
          role: 'admin',
          is_active: false,
          created_at: '2024-01-17T09:15:00Z',
        },
      ],
    },
    {
      id: '3',
      name: 'School C',
      address: '789 Pine Rd, Village',
      users: [],
    },
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(userInstanceSchema),
  });

  const handleAddUser = (data: UserInstanceFormData) => {
    console.log('Add user to instance:', selectedInstance?.id, data);
    setIsAddUserOpen(false);
    reset();
  };

  const handleEditUser = (data: UserInstanceFormData) => {
    console.log('Edit user:', selectedUser?.id, data);
    setIsEditUserOpen(false);
    reset();
  };

  const handleDeleteUser = () => {
    console.log('Delete user:', selectedUser?.id);
    setIsDeleteUserOpen(false);
    setSelectedUser(null);
  };

  const openAddUserDialog = (instance: Instance) => {
    setSelectedInstance(instance);
    reset({ role: 'admin' });
    setIsAddUserOpen(true);
  };

  const openEditUserDialog = (instance: Instance, user: UserInstance) => {
    setSelectedInstance(instance);
    setSelectedUser(user);
    reset({
      email: user.email,
      name: user.name,
      role: user.role,
    });
    setIsEditUserOpen(true);
  };

  const openDeleteUserDialog = (instance: Instance, user: UserInstance) => {
    setSelectedInstance(instance);
    setSelectedUser(user);
    setIsDeleteUserOpen(true);
  };

  const filteredInstances = instances.filter(
    (instance) =>
      searchQuery === '' ||
      instance.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      instance.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Access Control</h1>
        <p className="mt-2 text-slate-600">Manage user instances and operators for each school</p>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search instances by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Instances with Users */}
      <div className="grid gap-6 lg:grid-cols-2">
        {filteredInstances.map((instance) => (
          <Card key={instance.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                    <Server className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{instance.name}</CardTitle>
                    <CardDescription className="text-sm">{instance.address}</CardDescription>
                  </div>
                </div>
                <Button size="sm" onClick={() => openAddUserDialog(instance)}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {instance.users.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-slate-200 p-6 text-center">
                  <User className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm text-slate-500">No users assigned to this instance</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => openAddUserDialog(instance)}
                  >
                    Add First User
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {instance.users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-slate-900">{user.name}</p>
                            <p className="text-sm text-slate-500">{user.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.is_active ? 'success' : 'error'}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditUserDialog(instance, user)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openDeleteUserDialog(instance, user)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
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
        ))}
      </div>

      {filteredInstances.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-500">No instances found</p>
          </CardContent>
        </Card>
      )}

      {/* Add User Dialog */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent onClose={() => setIsAddUserOpen(false)}>
          <DialogHeader>
            <DialogTitle>Add User to {selectedInstance?.name}</DialogTitle>
            <DialogDescription>Create a new operator account for this instance</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleAddUser)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" required>
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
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

            <div className="space-y-2">
              <Label htmlFor="password" required>
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" required>
                Role
              </Label>
              <select
                id="role"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                {...register('role')}
              >
                <option value="admin">Admin</option>
                <option value="operator">Operator</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddUserOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create User</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
        <DialogContent onClose={() => setIsEditUserOpen(false)}>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleEditUser)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-email" required>
                Email
              </Label>
              <Input
                id="edit-email"
                type="email"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-name" required>
                Full Name
              </Label>
              <Input id="edit-name" error={errors.name?.message} {...register('name')} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditUserOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={isDeleteUserOpen} onOpenChange={setIsDeleteUserOpen}>
        <DialogContent onClose={() => setIsDeleteUserOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedUser?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteUserOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteUser}>
              Delete User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
