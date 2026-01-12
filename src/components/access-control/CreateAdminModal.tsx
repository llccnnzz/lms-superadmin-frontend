/**
 * Create Admin Modal
 * Modal for creating a new admin user directly in remote LMS instance
 */

import { useState, useEffect } from 'react';
import { Loader2, UserPlus, Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCreateRemoteAdmin } from '@/hooks/use-user-instances';
import type { Instance } from '@/types/instance.types';
import type { CreateRemoteAdminRequest } from '@/types/user-instance.types';

interface CreateAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  instance: Instance;
  onSuccess: () => void;
}

export function CreateAdminModal({ isOpen, onClose, instance, onSuccess }: CreateAdminModalProps) {
  const [formData, setFormData] = useState<CreateRemoteAdminRequest>({
    name: '',
    email: '',
    username: '',
    password: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  // Create admin mutation
  const createMutation = useCreateRemoteAdmin();

  // Real-time password validation
  useEffect(() => {
    if (confirmPassword) {
      setPasswordsMatch(formData.password === confirmPassword);
    } else {
      setPasswordsMatch(true);
    }
  }, [formData.password, confirmPassword]);

  // Handle input change
  const handleInputChange = (field: keyof CreateRemoteAdminRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validate form
  const isFormValid = () => {
    return (
      formData.name.trim().length >= 3 &&
      formData.email.trim().length >= 3 &&
      formData.username.trim().length >= 3 &&
      formData.password.length >= 8 &&
      confirmPassword.length >= 8 &&
      passwordsMatch &&
      /^[a-zA-Z0-9]+$/.test(formData.username) // Alphanumeric only
    );
  };

  // Handle create
  const handleCreate = async () => {
    if (!isFormValid()) return;

    try {
      await createMutation.mutateAsync({
        instanceId: instance.id,
        data: formData
      });

      // Reset form
      handleClose();
      onSuccess();
    } catch {
      // Error handled by mutation
    }
  };

  // Handle close
  const handleClose = () => {
    setFormData({
      name: '',
      email: '',
      username: '',
      password: '',
    });
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPasswordsMatch(true);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600" />
            Create New Admin
          </DialogTitle>
          <DialogDescription>
            Create a new administrator user for {instance.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              disabled={createMutation.isPending}
            />
            {formData.name && formData.name.length < 3 && (
              <p className="text-xs text-red-500">Name must be at least 3 characters</p>
            )}
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="john@school.com"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              disabled={createMutation.isPending}
            />
            {formData.email && !formData.email.includes('@') && (
              <p className="text-xs text-red-500">Enter a valid email address</p>
            )}
          </div>

          {/* Username Field */}
          <div className="space-y-2">
            <Label htmlFor="username">
              Username <span className="text-red-500">*</span>
            </Label>
            <Input
              id="username"
              placeholder="johndoe"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value.toLowerCase())}
              disabled={createMutation.isPending}
            />
            {formData.username && !/^[a-zA-Z0-9]+$/.test(formData.username) && (
              <p className="text-xs text-red-500">Username must be alphanumeric only</p>
            )}
            {formData.username && formData.username.length < 3 && (
              <p className="text-xs text-red-500">Username must be at least 3 characters</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password">
              Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                disabled={createMutation.isPending}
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
            {formData.password && formData.password.length < 8 && (
              <p className="text-xs text-red-500">Password must be at least 8 characters</p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <Label htmlFor="confirm-password">
              Confirm Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={createMutation.isPending}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            
            {/* Real-time password match indicator */}
            {confirmPassword && (
              <div className="flex items-center gap-2 text-xs">
                {passwordsMatch ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="text-green-600">Passwords match</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-red-500">Passwords do not match</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleCreate}
            disabled={!isFormValid() || createMutation.isPending}
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Create Admin
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
