/**
 * Profile Settings Page
 * User profile management with photo upload and password change
 */

import { useState } from 'react';
import { User, Camera, Key, Eye, EyeOff, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { changePassword } from '@/api/auth.service';
import { uploadFile } from '@/api/client';
import { toast } from 'sonner';
import type { ApiError } from '@/types';
import ImageCropDialog from '@/components/ImageCropDialog';
import { PasswordStrengthIndicator } from '@/components/PasswordStrengthIndicator';
import { useQueryClient } from '@tanstack/react-query';

// Validation schema for password change
const passwordSchema = z
  .object({
    old_password: z.string().min(1, 'Current password is required'),
    new_password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character'),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ['confirm_password'],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  // Watch password fields for real-time validation
  const newPassword = watch('new_password');
  const confirmPassword = watch('confirm_password');

  const handlePasswordChange = async (data: PasswordFormData) => {
    try {
      setIsSubmitting(true);
      await changePassword({
        old_password: data.old_password,
        new_password: data.new_password,
      });
      toast.success('Password berhasil diubah!');
      
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      
      setIsChangingPassword(false);
      reset();
      // Reset visibility states
      setShowOldPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      const apiError = err as ApiError;
      toast.error(apiError.message || 'Gagal mengubah password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        setIsCropDialogOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = async (croppedImageBlob: Blob) => {
    try {
      // Convert blob to file
      const croppedFile = new File([croppedImageBlob], 'profile-photo.jpg', {
        type: 'image/jpeg',
      });

      // Upload to backend
      const response = await uploadFile<{ photo_url: string }>(
        '/users/me/profile-photo',
        croppedFile,
        'photo',
        undefined,
        'patch'
      );

      toast.success('Profile photo updated successfully!');
      
      // ✅ Refetch notification panel AND unread count
      await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
      await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
      
      // Update local user state with cache-busting timestamp
      const { setUser } = useAuthStore.getState();
      if (user) {
        const photoUrlWithTimestamp = `${response.data.photo_url}?t=${Date.now()}`;
        setUser({ ...user, profile_photo_url: photoUrlWithTimestamp });
      }
      
      // Clear preview and close dialog
      setPreviewUrl(null);
      setIsCropDialogOpen(false);
    } catch (err) {
      const apiError = err as ApiError;
      toast.error(apiError.message || 'Failed to upload photo');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Profile Settings</h1>
        <p className="mt-2 text-slate-600">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Profile Info & Photo */}
        <div className="space-y-6 lg:col-span-1">
          {/* Profile Photo */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Photo</CardTitle>
              <CardDescription>Update your profile picture</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center gap-4">
                {/* Current/Preview Photo */}
                <div className="relative">
                  {previewUrl ? (
                    // Show preview during cropping
                    <img
                      src={previewUrl}
                      alt="Profile Preview"
                      className="h-32 w-32 rounded-full object-cover ring-4 ring-slate-100"
                    />
                  ) : user?.profile_photo_url && user.profile_photo_url.trim() ? (
                    // Show existing photo
                    <img
                      src={user.profile_photo_url}
                      alt="Profile Photo"
                      className="h-32 w-32 rounded-full object-cover ring-4 ring-slate-100"
                      onError={(e) => {
                        console.error('❌ Failed to load image:', user.profile_photo_url);
                        // Hide broken image and show icon instead
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : null}
                  
                  {/* Default Icon - shown when no photo or image failed to load */}
                  {!previewUrl && (!user?.profile_photo_url || !user.profile_photo_url.trim()) && (
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-blue-100">
                      <User className="h-16 w-16 text-blue-600" />
                    </div>
                  )}
                  
                  <label
                    htmlFor="photo-upload"
                    className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors"
                  >
                    <Camera className="h-5 w-5" />
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                  </label>
                </div>


                <p className="text-center text-xs text-slate-500">
                  JPG, PNG or GIF. Max 2MB.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* User Info Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                  <User className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>Your account details</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Full Name</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">
                      {user?.name || 'Not set'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Email Address</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Account Status</p>
                    <div className="flex items-center gap-2 mt-1">
                      {user?.is_active ? (
                        <>
                          <div className="h-2 w-2 rounded-full bg-green-500"></div>
                          <p className="text-sm font-semibold text-green-600">Active</p>
                        </>
                      ) : (
                        <>
                          <div className="h-2 w-2 rounded-full bg-red-500"></div>
                          <p className="text-sm font-semibold text-red-600">Inactive</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">User ID</p>
                    <p className="text-sm font-mono text-slate-900 mt-1">{user?.id}</p>
                  </div>
                </div>

                <div className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Member Since</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">
                      {user?.created_at
                        ? new Date(user.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Change Password */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <Key className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>Update your account password</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isChangingPassword ? (
                <form onSubmit={handleSubmit(handlePasswordChange)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="old_password" required>
                      Current Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="old_password"
                        type={showOldPassword ? 'text' : 'password'}
                        placeholder="Enter current password"
                        error={errors.old_password?.message}
                        {...register('old_password')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowOldPassword(!showOldPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showOldPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new_password" required>
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="new_password"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Enter new password"
                        error={errors.new_password?.message}
                        {...register('new_password')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {newPassword && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                        <PasswordStrengthIndicator 
                          password={newPassword} 
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm_password" required>
                      Confirm New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirm_password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Confirm new password"
                        error={errors.confirm_password?.message}
                        {...register('confirm_password')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {confirmPassword && (
                      <div className="mt-2">
                        {newPassword === confirmPassword ? (
                          <div className="flex items-center gap-2 text-sm text-green-700">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            <span>Password cocok</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-sm text-red-500">
                            <XCircle className="h-4 w-4" />
                            <span>Password tidak cocok</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" isLoading={isSubmitting}>
                      Update Password
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsChangingPassword(false);
                        reset();
                        setShowOldPassword(false);
                        setShowNewPassword(false);
                        setShowConfirmPassword(false);
                      }}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Keep your account secure by using a strong password. We recommend changing your password
                    regularly.
                  </p>
                  <Button onClick={() => setIsChangingPassword(true)}>Change Password</Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security Tips */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Security Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  Use a password with at least 8 characters
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  Include uppercase and lowercase letters
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  Add numbers and special characters
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  Avoid using personal information
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">✓</span>
                  Don't reuse passwords from other accounts
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Image Crop Dialog */}
      {previewUrl && (
        <ImageCropDialog
          open={isCropDialogOpen}
          onOpenChange={setIsCropDialogOpen}
          imageSrc={previewUrl}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
}
