/**
 * Instances Page
 * Manage LMS instances with CRUD operations
 */

import { useState, useMemo } from 'react';
import { Plus, Search, Edit, Trash2, Server, Loader2, ChevronLeft, ChevronRight, Camera, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/use-debounce';
import type { Instance, InstanceStatus } from '@/types/instance.types';
import { useInstances, useInstanceStats, useCreateInstance, useUpdateInstance, useDeleteInstance, useUploadInstanceLogo } from '@/hooks/use-instances';
import ImageCropDialog from '@/components/ImageCropDialog';

// Validation schemas
const instanceSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  ip_address: z.string().regex(/^(\d{1,3}\.){3}\d{1,3}$/, 'Invalid IP address format'),
  domain: z
    .string()
    .min(3, 'Domain is required')
    .refine(
      (value) => value.includes('.'),
      { message: 'Domain must be a valid FQDN, e.g., lms.school.sch.id' },
    ),
  ssh_username: z.string().min(2, 'SSH username is required'),
  ssh_private_key: z.string().min(10, 'SSH private key is required'),
  ssh_port: z.string().optional(),
});

// Edit schema - only name and address can be updated (domain is immutable)
const editInstanceSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
});

type InstanceFormData = z.infer<typeof instanceSchema>;
type EditInstanceFormData = z.infer<typeof editInstanceSchema>;

export function InstancesPage() {
  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Dialog States
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Image Crop States (untuk upload logo)
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [croppedImageBlob, setCroppedImageBlob] = useState<Blob | null>(null);
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  const [uploadTargetInstanceId, setUploadTargetInstanceId] = useState<string | null>(null);

  // API Calls
  const { data: stats } = useInstanceStats();
  const { data: instancesData, isLoading } = useInstances({
    page: currentPage,
    page_size: pageSize,
    search: debouncedSearch,
  });

  // Mutations
  const createMutation = useCreateInstance();
  const updateMutation = useUpdateInstance();
  const deleteMutation = useDeleteInstance();
  const uploadLogoMutation = useUploadInstanceLogo();

  // Memoize data
  const instances = useMemo(() => instancesData?.data || [], [instancesData?.data]);
  const totalPages = instancesData?.meta?.total_pages || 1;
  const total = instancesData?.meta?.total || 0;

  // Form for create
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InstanceFormData>({
    resolver: zodResolver(instanceSchema),
  });

  // Form for edit
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    formState: { errors: errorsEdit },
    reset: resetEdit,
    setValue: setValueEdit,
  } = useForm<EditInstanceFormData>({
    resolver: zodResolver(editInstanceSchema),
  });

  // Helper: Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper: Status badge
  const getStatusBadge = (status: InstanceStatus) => {
    switch (status) {
      case 'online':
        return <Badge variant="success">Online</Badge>;
      case 'offline':
        return <Badge variant="secondary">Offline</Badge>;
      case 'installing':
        return <Badge variant="warning" className="animate-pulse">Installing</Badge>;
      case 'failed':
        return <Badge variant="error">Failed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Image Upload Handlers
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, instanceId?: string) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setUploadTargetInstanceId(instanceId || null);
        setCropDialogOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setCroppedImageBlob(croppedBlob);
    const previewUrl = URL.createObjectURL(croppedBlob);
    setPreviewLogo(previewUrl);
    setCropDialogOpen(false);
    setImageSrc(null);
    
    // Only upload immediately if from table camera (not from edit dialog)
    // Edit dialog will upload when Save Changes is clicked
    if (uploadTargetInstanceId && !isEditDialogOpen) {
      const formData = new FormData();
      formData.append('logo', croppedBlob, 'logo.png');
      try {
        await uploadLogoMutation.mutateAsync({ id: uploadTargetInstanceId, formData });
        setCroppedImageBlob(null);
        setUploadTargetInstanceId(null);
        setPreviewLogo(null);
      } catch {
        // Error handled by mutation
      }
    } else {
      // From edit dialog - just store blob, upload on Save Changes
      setUploadTargetInstanceId(null);
    }
  };

  const handleUploadLogo = async (instanceId: string, suppressToast = false) => {
    if (!croppedImageBlob) return;
    try {
      const formData = new FormData();
      formData.append('logo', croppedImageBlob, 'logo.png');
      await uploadLogoMutation.mutateAsync({ id: instanceId, formData, suppressToast });
      setCroppedImageBlob(null);
      setPreviewLogo(null);
    } catch {
      // Error handled by mutation
    }
  };

  // Form Handlers
  const handleAddInstance = async (data: InstanceFormData) => {
    try {
      const result = await createMutation.mutateAsync(data);
      if (croppedImageBlob && result?.id) {
        // Suppress toast since create already shows success message
        await handleUploadLogo(result.id, true);
      }
      setIsAddDialogOpen(false);
      reset();
      setCroppedImageBlob(null);
      setPreviewLogo(null);
    } catch {
      // Error handled by mutation
    }
  };

  const handleEditInstance = async (data: EditInstanceFormData) => {
    if (!selectedInstance?.id) return;
    try {
      await updateMutation.mutateAsync({ id: selectedInstance.id, ...data });
      if (croppedImageBlob) {
        await handleUploadLogo(selectedInstance.id);
      }
      setIsEditDialogOpen(false);
      setSelectedInstance(null);
      resetEdit();
      setCroppedImageBlob(null);
      setPreviewLogo(null);
    } catch {
      // Error handled by mutation
    }
  };

  const handleDeleteInstance = async () => {
    if (!selectedInstance?.id) return;
    try {
      await deleteMutation.mutateAsync(selectedInstance.id);
      setIsDeleteDialogOpen(false);
      setSelectedInstance(null);
    } catch {
      // Error handled by mutation
    }
  };

  const openEditDialog = (instance: Instance) => {
    setSelectedInstance(instance);
    setValueEdit('name', instance.name);
    setValueEdit('address', instance.address);
    setIsEditDialogOpen(true);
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

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        {/* Total */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Server className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
          </CardContent>
        </Card>

        {/* Online */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online</CardTitle>
            <div className="h-2 w-2 rounded-full bg-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.online || 0}</div>
          </CardContent>
        </Card>

        {/* Offline */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offline</CardTitle>
            <div className="h-2 w-2 rounded-full bg-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.offline || 0}</div>
          </CardContent>
        </Card>

        {/* Installing */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Installing</CardTitle>
            <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.installing || 0}</div>
          </CardContent>
        </Card>

        {/* Failed */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <div className="h-2 w-2 rounded-full bg-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.failed || 0}</div>
          </CardContent>
        </Card>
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
          {!isLoading && instances.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <Server className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">No instances found</h3>
              <p className="mt-2 text-sm text-slate-600">
                {searchQuery ? 'Try adjusting your search query' : 'Get started by creating your first instance'}
              </p>
              {!searchQuery && (
                <Button className="mt-4" onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Instance
                </Button>
              )}
            </div>
          ) : (
            <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Instance</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                  </TableCell>
                </TableRow>
              ) : instances.length === 0 ? null : (
                instances.map((instance) => (
                  <TableRow key={instance.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={instance.logo_url} alt={instance.name} />
                            <AvatarFallback>{getInitials(instance.name)}</AvatarFallback>
                          </Avatar>
                          {/* Camera Icon Overlay */}
                          <label 
                            htmlFor={`logo-upload-${instance.id}`}
                            className="absolute bottom-0 right-0 bg-slate-900 rounded-full p-1 cursor-pointer hover:bg-slate-700 transition-colors"
                            title="Upload logo"
                          >
                            <Camera className="h-3 w-3 text-white" />
                            <input
                              id={`logo-upload-${instance.id}`}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileSelect(e, instance.id)}
                            />
                          </label>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{instance.name}</p>
                          <p className="text-sm text-slate-500">{instance.address}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-mono text-sm text-slate-900">{instance.ip_address}</p>
                    </TableCell>
                    <TableCell>
                      {instance.domain ? (
                        <a
                          href={`https://${instance.domain}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-sm text-blue-600 hover:underline"
                        >
                          {instance.domain}
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">(not set)</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(instance.status)}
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

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {instances.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}-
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

      {/* Add Instance Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Instance</DialogTitle>
            <DialogDescription>Create a new LMS instance for a school</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(handleAddInstance)} className="space-y-4">
            {/* Logo Upload Section */}
            <div className="space-y-2">
              <Label>Instance Logo (Optional)</Label>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  {previewLogo ? (
                    <AvatarImage src={previewLogo} alt="Preview" />
                  ) : (
                    <AvatarFallback>
                      <Server className="h-8 w-8" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('logo-upload-create')?.click()}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Choose Logo
                  </Button>
                  <input
                    id="logo-upload-create"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e)}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Max 2MB. You can crop and zoom after selecting.
                  </p>
                </div>
              </div>
            </div>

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
              <Textarea
                id="address"
                {...register('address')}
                placeholder="Full address of the institution"
                rows={2}
              />
              {errors.address && (
                <p className="text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>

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
							<div className="flex items-center gap-2">
								<Label htmlFor="domain" required>Domain</Label>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<HelpCircle className="h-4 w-4 text-slate-400 cursor-help" />
										</TooltipTrigger>
										<TooltipContent className="max-w-xs">
											<p className="text-sm">
												To install the application or instance, the server and domain settings must be prepared first.
												Make sure your domain DNS is pointing to the server IP address.
											</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
							<Input
								id="domain"
								placeholder="e.g. lms.sman1bandung.sch.id"
								error={errors.domain?.message}
								{...register('domain')}
							/>
							<p className="text-xs text-slate-500">
								Enter a fully qualified domain name (FQDN) that is already configured and pointing to your server IP.
							</p>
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
              <Textarea
                id="ssh_private_key"
                {...register('ssh_private_key')}
                placeholder="Paste your SSH private key here"
                rows={4}
                className="font-mono text-xs"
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Instance</DialogTitle>
            <DialogDescription>Update instance information</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitEdit(handleEditInstance)} className="space-y-4">
            {/* Logo Upload Section */}
            <div className="space-y-2">
              <Label>Instance Logo (Optional)</Label>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  {previewLogo ? (
                    <AvatarImage src={previewLogo} alt="Preview" />
                  ) : selectedInstance?.logo_url ? (
                    <AvatarImage src={selectedInstance.logo_url} alt={selectedInstance.name} />
                  ) : (
                    <AvatarFallback>
                      <Server className="h-8 w-8" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('logo-upload-edit')?.click()}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Change Logo
                  </Button>
                  <input
                    id="logo-upload-edit"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e, selectedInstance?.id)}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Max 2MB. You can crop and zoom after selecting.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-name">School Name *</Label>
              <Input
                id="edit-name"
                {...registerEdit('name')}
                placeholder="Enter school name"
              />
              {errorsEdit.name && (
                <p className="text-sm text-red-600">{errorsEdit.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-address">Address *</Label>
              <Textarea
                id="edit-address"
                {...registerEdit('address')}
                placeholder="Full address of the institution"
                rows={2}
              />
              {errorsEdit.address && (
                <p className="text-sm text-red-600">{errorsEdit.address.message}</p>
              )}
            </div>

            <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
              <p className="text-sm text-slate-600">
                <span className="font-medium">Note:</span> Domain (<span className="font-mono text-sm">{selectedInstance?.domain}</span>) cannot be changed after instance creation for security and SSL certificate reasons.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedInstance(null);
                  resetEdit();
                  setCroppedImageBlob(null);
                  setPreviewLogo(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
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

      {/* Image Crop Dialog */}
      {imageSrc && (
        <ImageCropDialog
          open={cropDialogOpen}
          onOpenChange={setCropDialogOpen}
          imageSrc={imageSrc}
          onCropComplete={handleCropComplete}
        />
      )}

    </div>
  );
}
