/**
 * Select User Modal
 * Modal for selecting an existing LMS user to assign as instance administrator
 */

import { useState } from 'react';
import { Search, Loader2, UserPlus, Shield, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useFetchInstanceUsers, useAssignAdmin } from '@/hooks/use-user-instances';
import { CreateAdminModal } from './CreateAdminModal';
import type { Instance } from '@/types/instance.types';
import type { LMSUser } from '@/types/user-instance.types';

interface SelectUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  instance: Instance;
  onSuccess: () => void;
}

export function SelectUserModal({ isOpen, onClose, instance, onSuccess }: SelectUserModalProps) {
  const [selectedUser, setSelectedUser] = useState<LMSUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Fetch available users from LMS
  const { data: lmsUsers, isLoading } = useFetchInstanceUsers(instance.id);

  // Assign admin mutation
  const assignMutation = useAssignAdmin();

  // Filter users by search query
  const filteredUsers = lmsUsers?.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle assign
  const handleAssign = async () => {
    if (!selectedUser) return;

    try {
      await assignMutation.mutateAsync({
        instanceId: instance.id,
        data: {
          lms_user_id: selectedUser.id,
          // name and email will be fetched from LMS by backend
        }
      });

      // Reset state
      setSelectedUser(null);
      setSearchQuery('');
      onSuccess();
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  // Handle close
  const handleClose = () => {
    setSelectedUser(null);
    setSearchQuery('');
    onClose();
  };

  // Handle create admin success
  const handleCreateSuccess = () => {
    setIsCreateModalOpen(false);
    onSuccess(); // Refresh the list
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Select User from {instance.name}
                </DialogTitle>
                <DialogDescription className="mt-1.5">
                  Choose an existing user from the LMS to assign as administrator
                </DialogDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreateModalOpen(true)}
                className="shrink-0"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New
              </Button>
            </div>
          </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* User List */}
        <div className="max-h-[400px] overflow-y-auto border rounded-lg">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-sm text-slate-600">Loading users from LMS...</p>
              </div>
            </div>
          ) : filteredUsers?.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="h-12 w-12 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-900">No users found</p>
              <p className="text-sm text-slate-500 mt-1">
                {searchQuery ? 'Try adjusting your search query' : 'No available users in this instance'}
              </p>
            </div>
          ) : (
            filteredUsers?.map(user => (
              <div
                key={user.id}
                onClick={() => !user.is_admin && setSelectedUser(user)}
                className={`
                  p-4 border-b last:border-b-0 transition-all duration-200
                  ${user.is_admin 
                    ? 'opacity-50 cursor-not-allowed bg-slate-50' 
                    : 'cursor-pointer hover:bg-blue-50'
                  }
                  ${selectedUser?.id === user.id && !user.is_admin 
                    ? 'bg-blue-50 border-l-4 border-l-blue-600' 
                    : ''
                  }
                `}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900">{user.name}</p>
                      {selectedUser?.id === user.id && !user.is_admin && (
                        <Badge variant="default" className="text-xs">Selected</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>
                    
                    {/* User Info */}
                    <div className="flex items-center gap-2 mt-2">
                      {user.userable_type && (
                        <Badge variant="secondary" className="text-xs">
                          {user.userable_type.includes('Teacher') ? 'Teacher' : 'Staff'}
                        </Badge>
                      )}
                      {user.roles.length > 0 && user.roles.map(role => (
                        <Badge key={role} variant="secondary" className="text-xs">
                          {role}
                        </Badge>
                      ))}
                      <Badge 
                        variant={user.is_active ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {user.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                  
                  {user.is_admin && (
                    <Badge variant="default" className="ml-2 bg-green-100 text-green-700 hover:bg-green-100">
                      <Shield className="h-3 w-3 mr-1" />
                      Already Admin
                    </Badge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedUser || selectedUser.is_admin || assignMutation.isPending}
          >
            {assignMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Assign as Admin
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Create Admin Modal */}
    <CreateAdminModal
      isOpen={isCreateModalOpen}
      onClose={() => setIsCreateModalOpen(false)}
      instance={instance}
      onSuccess={handleCreateSuccess}
    />
  </>
  );
}
