/**
 * Profile Settings Page
 * User profile management with photo upload and password change
 */

import { useState } from 'react';
import { User, Camera, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Validation schema for password change
const passwordSchema = z
  .object({
    old_password: z.string().min(8, 'Password must be at least 8 characters'),
    new_password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ['confirm_password'],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user } = useAuthStore();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const handlePasswordChange = (data: PasswordFormData) => {
    console.log('Change password:', data);
    setIsChangingPassword(false);
    reset();
    // TODO: API call to change password
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoUpload = () => {
    if (!selectedFile) return;
    console.log('Upload photo:', selectedFile);
    // TODO: API call to upload photo
    // In real implementation, this would use react-easy-crop for cropping
  };

  const handleCancelUpload = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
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
                    <img
                      src={previewUrl}
                      alt="Profile preview"
                      className="h-32 w-32 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-blue-100">
                      <User className="h-16 w-16 text-blue-600" />
                    </div>
                  )}
                  <label
                    htmlFor="photo-upload"
                    className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700"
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

                {/* Upload Actions */}
                {selectedFile && (
                  <div className="flex w-full gap-2">
                    <Button className="flex-1" onClick={handlePhotoUpload}>
                      Upload
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={handleCancelUpload}>
                      Cancel
                    </Button>
                  </div>
                )}

                <p className="text-center text-xs text-slate-500">
                  JPG, PNG or GIF. Max 2MB.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* User Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-slate-900">Email</p>
                <p className="text-sm text-slate-600">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Name</p>
                <p className="text-sm text-slate-600">{user?.name || 'Not set'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Status</p>
                <p className="text-sm text-green-600">{user?.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Member Since</p>
                <p className="text-sm text-slate-600">
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'N/A'}
                </p>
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
                    <Input
                      id="old_password"
                      type="password"
                      placeholder="Enter current password"
                      error={errors.old_password?.message}
                      {...register('old_password')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new_password" required>
                      New Password
                    </Label>
                    <Input
                      id="new_password"
                      type="password"
                      placeholder="Enter new password"
                      error={errors.new_password?.message}
                      {...register('new_password')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm_password" required>
                      Confirm New Password
                    </Label>
                    <Input
                      id="confirm_password"
                      type="password"
                      placeholder="Confirm new password"
                      error={errors.confirm_password?.message}
                      {...register('confirm_password')}
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit">Update Password</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsChangingPassword(false);
                        reset();
                      }}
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
    </div>
  );
}
