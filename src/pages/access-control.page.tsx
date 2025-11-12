/**
 * Access Control Page
 * Manage user instances (school admins) per instance
 * 
 * Features:
 * - Global search (by instance name/address)
 * - Local search per instance (by user name/email)
 * - Instance pagination (5 per page)
 * - User pagination (10 per page per instance)
 * - Full CRUD operations (Create, Edit, Delete)
 * - Toggle user status (Active/Inactive)
 * - Real API integration with React Query
 */

import { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Server, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Shield, 
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useInstances } from '@/hooks/use-instances';
import { 
  useUserInstances, 
  useCreateUserInstance, 
  useUpdateUserInstance, 
  useDeleteUserInstance 
} from '@/hooks/use-user-instances';
import type { UserInstance, CreateUserInstanceRequest, UpdateUserInstanceRequest } from '@/types/user-instance.types';
import type { Instance } from '@/types/instance.types';

export function AccessControlPage() {
  // ===== STATE MANAGEMENT =====
  // Search states
  const [globalSearch, setGlobalSearch] = useState('');
  const [localSearches, setLocalSearches] = useState<Record<string, string>>({});
  
  // Pagination states
  const [currentInstancePage, setCurrentInstancePage] = useState(1);
  const [userPages, setUserPages] = useState<Record<string, number>>({});
  
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Selected items
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserInstance | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    instance_id: '',
    name: '',
    email: '',
    password: '',
    role: 'admin' as 'admin' | 'manager',
  });
  const [showPassword, setShowPassword] = useState(false);
  
  // Constants
  const INSTANCES_PER_PAGE = 5;
  const USERS_PER_PAGE = 10;
  
  // ===== DATA FETCHING =====
  const { data: instancesData, isLoading: instancesLoading } = useInstances({ 
    page: 1, 
    page_size: 100 
  });
  const { data: usersData, isLoading: usersLoading } = useUserInstances({ 
    page: 1, 
    page_size: 1000 
  });
  
  // Mutations
  const createMutation = useCreateUserInstance();
  const updateMutation = useUpdateUserInstance();
  const deleteMutation = useDeleteUserInstance();
  
  const isLoading = instancesLoading || usersLoading;
  
  // ===== COMPUTED DATA =====
  // Group users by instance
  const usersByInstance = useMemo(() => {
    const allUsers = usersData?.data || [];
    const grouped: Record<string, UserInstance[]> = {};
    allUsers.forEach(user => {
      if (!grouped[user.instance_id]) {
        grouped[user.instance_id] = [];
      }
      grouped[user.instance_id].push(user);
    });
    return grouped;
  }, [usersData?.data]);
  
  // Global filter: by instance name/address
  const filteredInstances = useMemo(() => {
    const instances = instancesData?.data || [];
    if (!globalSearch) return instances;
    const query = globalSearch.toLowerCase();
    return instances.filter(inst => 
      inst.name.toLowerCase().includes(query) ||
      inst.address?.toLowerCase().includes(query)
    );
  }, [instancesData?.data, globalSearch]);
  
  // Instance pagination
  const totalInstancePages = Math.ceil(filteredInstances.length / INSTANCES_PER_PAGE);
  const paginatedInstances = useMemo(() => {
    const start = (currentInstancePage - 1) * INSTANCES_PER_PAGE;
    return filteredInstances.slice(start, start + INSTANCES_PER_PAGE);
  }, [filteredInstances, currentInstancePage]);
  
  // Get users for a specific instance with local search
  const getInstanceUsers = (instanceId: string) => {
    const users = usersByInstance[instanceId] || [];
    const localSearch = localSearches[instanceId];
    
    if (!localSearch) return users;
    
    const query = localSearch.toLowerCase();
    return users.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  };
  
  // Get paginated users for a specific instance
  const getPaginatedUsers = (instanceId: string) => {
    const users = getInstanceUsers(instanceId);
    const page = userPages[instanceId] || 1;
    const start = (page - 1) * USERS_PER_PAGE;
    return users.slice(start, start + USERS_PER_PAGE);
  };
  
  // Get total pages for instance users
  const getUserTotalPages = (instanceId: string) => {
    const users = getInstanceUsers(instanceId);
    return Math.ceil(users.length / USERS_PER_PAGE);
  };
  
  // ===== EVENT HANDLERS =====
  // Global search handler
  const handleGlobalSearchChange = (value: string) => {
    setGlobalSearch(value);
    setCurrentInstancePage(1); // Reset to first page
  };
  
  // Local search handler
  const handleLocalSearchChange = (instanceId: string, value: string) => {
    setLocalSearches(prev => ({
      ...prev,
      [instanceId]: value
    }));
    // Reset pagination for this instance
    setUserPages(prev => ({
      ...prev,
      [instanceId]: 1
    }));
  };
  
  // User page change handler
  const handleUserPageChange = (instanceId: string, newPage: number) => {
    setUserPages(prev => ({
      ...prev,
      [instanceId]: newPage
    }));
  };
  
  // Open add dialog
  const openAddDialog = (instance: Instance) => {
    setSelectedInstance(instance);
    setFormData({
      instance_id: instance.id,
      name: '',
      email: '',
      password: '',
      role: 'admin',
    });
    setShowPassword(false);
    setIsAddDialogOpen(true);
  };
  
  // Open edit dialog
  const openEditDialog = (user: UserInstance) => {
    setSelectedUser(user);
    setFormData({
      instance_id: user.instance_id,
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
    });
    setShowPassword(false);
    setIsEditDialogOpen(true);
  };
  
  // Open delete dialog
  const openDeleteDialog = (user: UserInstance) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };
  
  // Create user handler
  const handleCreate = async () => {
    try {
      const data: CreateUserInstanceRequest = {
        instance_id: formData.instance_id,
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };
      await createMutation.mutateAsync(data);
      setIsAddDialogOpen(false);
      setFormData({ instance_id: '', name: '', email: '', password: '', role: 'admin' });
    } catch {
      // Error handled by mutation
    }
  };
  
  // Update user handler
  const handleUpdate = async () => {
    if (!selectedUser) return;
    
    try {
      const data: UpdateUserInstanceRequest = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
      };
      await updateMutation.mutateAsync({ id: selectedUser.id, data });
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    } catch {
      // Error handled by mutation
    }
  };
  
  // Delete user handler
  const handleDelete = async () => {
    if (!selectedUser) return;
    
    try {
      await deleteMutation.mutateAsync(selectedUser.id);
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    } catch {
      // Error handled by mutation
    }
  };
  
  // ===== RENDER LOADING STATE =====
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-600">Loading access control data...</p>
        </div>
      </div>
    );
  }
  
  // ===== MAIN RENDER =====
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Access Control</h1>
        <p className="mt-2 text-slate-600">Manage user instances and operators for each school</p>
      </div>
      
      {/* Global Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search instances by name or address..."
              value={globalSearch}
              onChange={(e) => handleGlobalSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Instance Cards */}
      <div className="space-y-6">
        {paginatedInstances.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center space-y-3">
                <Shield className="h-12 w-12 text-slate-400" />
                <div className="text-center">
                  <p className="text-lg font-medium text-slate-900">No instances found</p>
                  <p className="text-sm text-slate-500">
                    {globalSearch 
                      ? 'Try adjusting your search query' 
                      : 'There are no instances available at the moment'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          paginatedInstances.map((instance) => {
            const users = getInstanceUsers(instance.id);
            const paginatedUsers = getPaginatedUsers(instance.id);
            const currentUserPage = userPages[instance.id] || 1;
            const totalUserPages = getUserTotalPages(instance.id);
            const localSearch = localSearches[instance.id] || '';
            
            return (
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
                    <Button size="sm" onClick={() => openAddDialog(instance)}>
                      <Plus className="mr-1 h-3 w-3" />
                      Add User
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  {/* Local Search */}
                  <div className="mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        placeholder="Search users in this instance..."
                        value={localSearch}
                        onChange={(e) => handleLocalSearchChange(instance.id, e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  
                  {/* Users Table */}
                  {paginatedUsers.length === 0 ? (
                    <div className="rounded-lg border-2 border-dashed border-slate-200 p-8 text-center">
                      <User className="mx-auto h-8 w-8 text-slate-400" />
                      <p className="mt-2 text-sm text-slate-500">
                        {localSearch ? 'No users match your search' : 'No users assigned to this instance'}
                      </p>
                      {!localSearch && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => openAddDialog(instance)}
                        >
                          Add First User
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
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedUsers.map((user) => (
                            <TableRow key={user.id}>
                              <TableCell>
                                <p className="font-medium text-slate-900">{user.name}</p>
                              </TableCell>
                              <TableCell>
                                <p className="text-sm text-slate-500">{user.email}</p>
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary" className="capitalize">
                                  {user.role}
                                </Badge>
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
                                    onClick={() => openEditDialog(user)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openDeleteDialog(user)}
                                  >
                                    <Trash2 className="h-4 w-4 text-red-600" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      
                      {/* User Pagination */}
                      {totalUserPages > 1 && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t">
                          <div className="text-sm text-slate-500">
                            Showing {(currentUserPage - 1) * USERS_PER_PAGE + 1}-
                            {Math.min(currentUserPage * USERS_PER_PAGE, users.length)} of {users.length}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUserPageChange(instance.id, currentUserPage - 1)}
                              disabled={currentUserPage === 1}
                            >
                              <ChevronLeft className="h-4 w-4 mr-1" />
                              Previous
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUserPageChange(instance.id, currentUserPage + 1)}
                              disabled={currentUserPage === totalUserPages}
                            >
                              Next
                              <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
        
        {/* Instance Pagination */}
        {totalInstancePages > 1 && (
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <div className="text-sm text-slate-500">
                Showing page {currentInstancePage} of {totalInstancePages} ({filteredInstances.length} total instances)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentInstancePage(prev => Math.max(1, prev - 1))}
                  disabled={currentInstancePage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalInstancePages) }, (_, i) => {
                    let pageNum;
                    if (totalInstancePages <= 5) {
                      pageNum = i + 1;
                    } else if (currentInstancePage <= 3) {
                      pageNum = i + 1;
                    } else if (currentInstancePage >= totalInstancePages - 2) {
                      pageNum = totalInstancePages - 4 + i;
                    } else {
                      pageNum = currentInstancePage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={currentInstancePage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentInstancePage(pageNum)}
                        className="w-10"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentInstancePage(prev => Math.min(totalInstancePages, prev + 1))}
                  disabled={currentInstancePage === totalInstancePages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Add User Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add User to {selectedInstance?.name}</DialogTitle>
            <DialogDescription>Create a new operator account for this instance</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john@school.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select
                value={formData.role}
                onValueChange={(value: 'admin' | 'manager') => setFormData(prev => ({ ...prev, role: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={!formData.name || !formData.email || !formData.password || createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Create User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john@school.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-role">Role *</Label>
              <Select
                value={formData.role}
                onValueChange={(value: 'admin' | 'manager') => setFormData(prev => ({ ...prev, role: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate}
              disabled={!formData.name || !formData.email || updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Update User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete User Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{selectedUser?.name}</strong>? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
