/**
 * Access Control Page
 * Manage user instances (school admins) per instance
 * 
 * Features:
 * - Real-time global search (by instance name/address) - client-side filtering
 * - Real-time local search per instance (by user name/email) - client-side filtering
 * - Instance pagination (5 per page)
 * - User pagination (10 per page per instance)
 * - Full CRUD operations (Create, Edit, Delete)
 * - Toggle user status (Active/Inactive)
 * - Real API integration with React Query
 */

import { useState, useMemo } from 'react';
import { 
  Search, 
  Edit, 
  Trash2, 
  Server, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Shield, 
  Loader2,
  UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useInstances } from '@/hooks/use-instances';
import { 
  useUserInstances, 
  useUpdateUserInstance,
  useRemoveAdmin
} from '@/hooks/use-user-instances';
import { SelectUserModal } from '@/components/access-control';
import type { UserInstance, UpdateUserInstanceRequest } from '@/types/user-instance.types';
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
  const [isSelectUserModalOpen, setIsSelectUserModalOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Selected items
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserInstance | null>(null);
  
  // Form states (for edit only)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    is_active: true,
  });
  
  // Constants
  const INSTANCES_PER_PAGE = 5;
  const USERS_PER_PAGE = 10;
  
  // ===== DATA FETCHING =====
  // Fetch ALL instances for client-side filtering (like admin search)
  const { data: instancesData, isLoading: instancesLoading } = useInstances({ 
    page: 1, 
    page_size: 1000, // Fetch all instances for client-side filtering
  });
  const { data: usersData, isLoading: usersLoading } = useUserInstances({ 
    page: 1, 
    page_size: 10 
  });
  
  // Mutations
  const updateMutation = useUpdateUserInstance();
  const removeMutation = useRemoveAdmin();
  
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
  
  // Client-side filtering and pagination (like admin search)
  const allInstances = instancesData?.data || [];
  
  // Filter instances based on search (real-time)
  const filteredInstances = useMemo(() => {
    if (!globalSearch) return allInstances;
    
    const query = globalSearch.toLowerCase();
    return allInstances.filter(instance =>
      instance.name.toLowerCase().includes(query) ||
      instance.address.toLowerCase().includes(query)
    );
  }, [allInstances, globalSearch]);
  
  // Paginate filtered results
  const totalInstancePages = Math.ceil(filteredInstances.length / INSTANCES_PER_PAGE);
  const totalInstancesCount = filteredInstances.length;
  const startIndex = (currentInstancePage - 1) * INSTANCES_PER_PAGE;
  const instances = filteredInstances.slice(startIndex, startIndex + INSTANCES_PER_PAGE);
  
  // Get users for a specific instance with local search
  const getInstanceUsers = (instanceId: string) => {
    const users = usersByInstance[instanceId] || [];
    const localSearch = localSearches[instanceId];
    
    if (!localSearch) return users;
    
    const query = localSearch.toLowerCase();
    return users.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.username.toLowerCase().includes(query) ||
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
  // Global search handler - real-time client-side filtering (like admin search)
  const handleGlobalSearchChange = (value: string) => {
    setGlobalSearch(value);
    setCurrentInstancePage(1); // Reset to page 1 when searching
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
  
  // Open select user modal
  const openSelectUserModal = (instance: Instance) => {
    setSelectedInstance(instance);
    setIsSelectUserModalOpen(true);
  };

  // Handle success after assigning
  const handleAssignSuccess = () => {
    // Data will be refreshed automatically by React Query
  };
  
  // Open edit dialog
  const openEditDialog = (user: UserInstance) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      is_active: user.is_active,
    });
    setIsEditDialogOpen(true);
  };
  
  // Open delete dialog
  const openDeleteDialog = (user: UserInstance) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };
  
  
  // Update user handler
  const handleUpdate = async () => {
    if (!selectedUser) return;
    
    try {
      const data: UpdateUserInstanceRequest = {
        name: formData.name,
        email: formData.email,
        is_active: formData.is_active,
      };
      await updateMutation.mutateAsync({ id: selectedUser.id, data });
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    } catch {
      // Error handled by mutation
    }
  };
  
  // Delete user handler (removes admin role)
  const handleDelete = async () => {
    if (!selectedUser) return;
    
    try {
      // Use removeMutation which calls SSH to remove admin role
      await removeMutation.mutateAsync({
        instanceId: selectedUser.instance_id,
        lmsUserId: selectedUser.lms_user_id
      });
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    } catch {
      // Error handled by mutation
    }
  };
  
  // ===== RENDER LOADING STATE =====
  if (instancesLoading || usersLoading) {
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
        {instances.length === 0 ? (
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
          instances.map((instance) => {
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
                    <Button size="sm" onClick={() => openSelectUserModal(instance)}>
                      <UserPlus className="mr-1 h-3 w-3" />
                      Add Admin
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
                          onClick={() => openSelectUserModal(instance)}
                        >
                          <UserPlus className="mr-2 h-4 w-4" />
                          Assign First Admin
                        </Button>
                      )}
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Username</TableHead>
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
                                <p className="text-sm text-slate-600 font-mono">{user.username}</p>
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
                      <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <p className="text-sm text-slate-500">
                          Showing {users.length > 0 ? (currentUserPage - 1) * USERS_PER_PAGE + 1 : 0}-
                          {Math.min(currentUserPage * USERS_PER_PAGE, users.length)} of {users.length}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUserPageChange(instance.id, currentUserPage - 1)}
                            disabled={currentUserPage === 1 || users.length === 0}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                          </Button>
                          
                          {/* Page numbers */}
                          <div className="flex gap-1">
                            {Array.from({ length: Math.min(5, totalUserPages) }, (_, i) => {
                              let pageNum;
                              if (totalUserPages <= 5) {
                                pageNum = i + 1;
                              } else if (currentUserPage <= 3) {
                                pageNum = i + 1;
                              } else if (currentUserPage >= totalUserPages - 2) {
                                pageNum = totalUserPages - 4 + i;
                              } else {
                                pageNum = currentUserPage - 2 + i;
                              }
                              
                              return (
                                <Button
                                  key={pageNum}
                                  variant={currentUserPage === pageNum ? 'default' : 'outline'}
                                  size="sm"
                                  onClick={() => handleUserPageChange(instance.id, pageNum)}
                                  disabled={users.length === 0}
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
                            onClick={() => handleUserPageChange(instance.id, currentUserPage + 1)}
                            disabled={currentUserPage === totalUserPages || users.length === 0}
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
            );
          })
        )}
        
        {/* Instance Pagination */}
        <Card>
          <CardContent className="flex items-center justify-between py-4">
            <p className="text-sm text-slate-500">
              Showing {instances.length > 0 ? (currentInstancePage - 1) * INSTANCES_PER_PAGE + 1 : 0}-
              {Math.min(currentInstancePage * INSTANCES_PER_PAGE, totalInstancesCount)} of {totalInstancesCount}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentInstancePage(prev => Math.max(1, prev - 1))}
                disabled={currentInstancePage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              
              {/* Page numbers */}
              <div className="flex gap-1">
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
                      variant={currentInstancePage === pageNum ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentInstancePage(pageNum)}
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
                onClick={() => setCurrentInstancePage(prev => Math.min(totalInstancePages, prev + 1))}
                disabled={currentInstancePage === totalInstancePages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Select User Modal */}
      {selectedInstance && (
        <SelectUserModal
          isOpen={isSelectUserModalOpen}
          onClose={() => setIsSelectUserModalOpen(false)}
          instance={selectedInstance}
          onSuccess={handleAssignSuccess}
        />
      )}
      
      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Administrator</DialogTitle>
            <DialogDescription>Update administrator information and status</DialogDescription>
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
              <Label htmlFor="edit-email">Email Address *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john.doe@example.com"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="edit-active">Active Status</Label>
                <p className="text-sm text-slate-500">
                  Enable or disable admin access
                </p>
              </div>
              <Switch
                id="edit-active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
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
                  Update Admin
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Remove Admin Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Administrator</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove <strong>{selectedUser?.name}</strong> as administrator? 
              This will revoke their admin role in the LMS instance.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDelete}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing Admin...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove Admin
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
