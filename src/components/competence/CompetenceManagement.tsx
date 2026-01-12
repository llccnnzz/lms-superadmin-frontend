/**
 * Competence Management Component
 * Manage Core Competences (KI) and Basic Competences (KD)
 */

import { useState } from 'react';
import { Plus, Edit, Trash2, GraduationCap, Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useCoreCompetences,
  useBasicCompetences,
  useCreateCoreCompetence,
  useUpdateCoreCompetence,
  useDeleteCoreCompetence,
  useCreateBasicCompetence,
  useUpdateBasicCompetence,
  useDeleteBasicCompetence,
} from '@/hooks/use-competence';
import type { CoreCompetence, BasicCompetence } from '@/types';

// Validation schemas
const coreCompetenceSchema = z.object({
  code: z.number().min(1, 'Code must be at least 1').max(10, 'Code must be at most 10'),
  key: z.string().min(1, 'Key is required'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
});

const basicCompetenceSchema = z.object({
  core_competence_id: z.string().min(1, 'Core competence is required'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  code: z.number().min(1, 'Code must be at least 1'),
  semester: z.number().min(1).max(2, 'Semester must be 1 or 2'),
});

type CoreCompetenceFormData = z.infer<typeof coreCompetenceSchema>;
type BasicCompetenceFormData = z.infer<typeof basicCompetenceSchema>;

export default function CompetenceManagement() {
  const [activeSubTab, setActiveSubTab] = useState<'ki' | 'kd'>('ki');

  // Core Competence (KI) states
  const [isAddKIOpen, setIsAddKIOpen] = useState(false);
  const [isEditKIOpen, setIsEditKIOpen] = useState(false);
  const [isDeleteKIOpen, setIsDeleteKIOpen] = useState(false);
  const [selectedKI, setSelectedKI] = useState<CoreCompetence | null>(null);

  // Basic Competence (KD) states
  const [isAddKDOpen, setIsAddKDOpen] = useState(false);
  const [isEditKDOpen, setIsEditKDOpen] = useState(false);
  const [isDeleteKDOpen, setIsDeleteKDOpen] = useState(false);
  const [selectedKD, setSelectedKD] = useState<BasicCompetence | null>(null);

  // API hooks
  const { data: coreCompetences = [], isLoading: isLoadingKI } = useCoreCompetences() as { data: CoreCompetence[]; isLoading: boolean };
  const { data: basicCompetences = [], isLoading: isLoadingKD } = useBasicCompetences() as { data: BasicCompetence[]; isLoading: boolean };
  const createKIMutation = useCreateCoreCompetence();
  const updateKIMutation = useUpdateCoreCompetence();
  const deleteKIMutation = useDeleteCoreCompetence();
  const createKDMutation = useCreateBasicCompetence();
  const updateKDMutation = useUpdateBasicCompetence();
  const deleteKDMutation = useDeleteBasicCompetence();

  // Forms
  const kiForm = useForm<CoreCompetenceFormData>({
    resolver: zodResolver(coreCompetenceSchema),
  });

  const kdForm = useForm<BasicCompetenceFormData>({
    resolver: zodResolver(basicCompetenceSchema),
    defaultValues: {
      semester: 1,
      code: 1,
    },
  });

  // Handlers - KI
  const handleAddKI = async (data: CoreCompetenceFormData) => {
    try {
      await createKIMutation.mutateAsync(data);
      setIsAddKIOpen(false);
      kiForm.reset();
      toast.success('Core Competence created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create core competence');
    }
  };

  const handleEditKI = async (data: CoreCompetenceFormData) => {
    if (!selectedKI) return;
    try {
      await updateKIMutation.mutateAsync({ id: selectedKI.id, data });
      setIsEditKIOpen(false);
      kiForm.reset();
      toast.success('Core Competence updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update core competence');
    }
  };

  const handleDeleteKI = async () => {
    if (!selectedKI) return;
    try {
      await deleteKIMutation.mutateAsync(selectedKI.id);
      setIsDeleteKIOpen(false);
      setSelectedKI(null);
      toast.success('Core Competence deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete core competence');
    }
  };

  // Handlers - KD
  const handleAddKD = async (data: BasicCompetenceFormData) => {
    try {
      await createKDMutation.mutateAsync(data);
      setIsAddKDOpen(false);
      kdForm.reset();
      toast.success('Basic Competence created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create basic competence');
    }
  };

  const handleEditKD = async (data: BasicCompetenceFormData) => {
    if (!selectedKD) return;
    try {
      await updateKDMutation.mutateAsync({ id: selectedKD.id, data });
      setIsEditKDOpen(false);
      kdForm.reset();
      toast.success('Basic Competence updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update basic competence');
    }
  };

  const handleDeleteKD = async () => {
    if (!selectedKD) return;
    try {
      await deleteKDMutation.mutateAsync(selectedKD.id);
      setIsDeleteKDOpen(false);
      setSelectedKD(null);
      toast.success('Basic Competence deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete basic competence');
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub Tabs */}
      <div className="flex gap-2">
        <Button
          variant={activeSubTab === 'ki' ? 'default' : 'outline'}
          onClick={() => setActiveSubTab('ki')}
        >
          <GraduationCap className="mr-2 h-4 w-4" />
          Core Competence (KI)
        </Button>
        <Button
          variant={activeSubTab === 'kd' ? 'default' : 'outline'}
          onClick={() => setActiveSubTab('kd')}
        >
          <Award className="mr-2 h-4 w-4" />
          Basic Competence (KD)
        </Button>
      </div>

      {/* KI Tab */}
      {activeSubTab === 'ki' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Core Competences (KI)</h2>
              <p className="text-sm text-slate-600">Manage core competences for your courses</p>
            </div>
            <Button onClick={() => setIsAddKIOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add KI
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Core Competences ({coreCompetences.length})</CardTitle>
              <CardDescription>Available core competences in your library</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingKI ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <span className="ml-3 text-slate-600">Loading...</span>
                </div>
              ) : coreCompetences.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <GraduationCap className="h-12 w-12 text-slate-400" />
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">No core competences</h3>
                  <p className="mt-2 text-sm text-slate-600">Get started by creating your first core competence</p>
                  <Button className="mt-4" onClick={() => setIsAddKIOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create KI
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Key</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coreCompetences.map((ki) => (
                      <TableRow key={ki.id}>
                        <TableCell>
                          <Badge variant="secondary">{ki.code}</Badge>
                        </TableCell>
                        <TableCell>{ki.key}</TableCell>
                        <TableCell>{ki.name}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedKI(ki);
                                kiForm.reset({
                                  code: ki.code,
                                  key: ki.key,
                                  name: ki.name,
                                });
                                setIsEditKIOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedKI(ki);
                                setIsDeleteKIOpen(true);
                              }}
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
        </div>
      )}

      {/* KD Tab */}
      {activeSubTab === 'kd' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Basic Competences (KD)</h2>
              <p className="text-sm text-slate-600">Manage basic competences for your courses</p>
            </div>
            <Button onClick={() => setIsAddKDOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add KD
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Basic Competences ({basicCompetences.length})</CardTitle>
              <CardDescription>Available basic competences in your library</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingKD ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <span className="ml-3 text-slate-600">Loading...</span>
                </div>
              ) : basicCompetences.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Award className="h-12 w-12 text-slate-400" />
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">No basic competences</h3>
                  <p className="mt-2 text-sm text-slate-600">Get started by creating your first basic competence</p>
                  <Button className="mt-4" onClick={() => setIsAddKDOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create KD
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Core Competence</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {basicCompetences.map((kd) => {
                      const ki = coreCompetences.find((c) => c.id === kd.core_competence_id);
                      return (
                        <TableRow key={kd.id}>
                          <TableCell>
                            <Badge variant="secondary">{kd.code}</Badge>
                          </TableCell>
                          <TableCell>{ki?.code || 'N/A'}</TableCell>
                          <TableCell>{kd.name}</TableCell>
                          <TableCell>
                            <Badge>{kd.semester}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedKD(kd);
                                  kdForm.reset({
                                    core_competence_id: kd.core_competence_id,
                                    name: kd.name,
                                    code: kd.code,
                                    semester: kd.semester,
                                  });
                                  setIsEditKDOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedKD(kd);
                                  setIsDeleteKDOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add KI Dialog */}
      <Dialog open={isAddKIOpen} onOpenChange={setIsAddKIOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Core Competence (KI)</DialogTitle>
            <DialogDescription>Create a new core competence for your courses</DialogDescription>
          </DialogHeader>
          <form onSubmit={kiForm.handleSubmit(handleAddKI)} className="space-y-4">
            <div>
              <Label htmlFor="code">Code *</Label>
              <Input 
                id="code" 
                type="number" 
                placeholder="e.g., 3, 4" 
                {...kiForm.register('code', { valueAsNumber: true })} 
              />
              {kiForm.formState.errors.code && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.code.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="key">Key *</Label>
              <Input id="key" placeholder="e.g., pengetahuan, keterampilan" {...kiForm.register('key')} />
              {kiForm.formState.errors.key && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.key.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input id="name" placeholder="Full description" {...kiForm.register('name')} />
              {kiForm.formState.errors.name && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.name.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddKIOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createKIMutation.isPending}>
                {createKIMutation.isPending ? 'Creating...' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit KI Dialog */}
      <Dialog open={isEditKIOpen} onOpenChange={setIsEditKIOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Core Competence</DialogTitle>
            <DialogDescription>Update core competence details</DialogDescription>
          </DialogHeader>
          <form onSubmit={kiForm.handleSubmit(handleEditKI)} className="space-y-4">
            <div>
              <Label htmlFor="edit-code">Code *</Label>
              <Input 
                id="edit-code" 
                type="number" 
                {...kiForm.register('code', { valueAsNumber: true })} 
              />
              {kiForm.formState.errors.code && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.code.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="edit-key">Key *</Label>
              <Input id="edit-key" {...kiForm.register('key')} />
              {kiForm.formState.errors.key && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.key.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="edit-name">Name *</Label>
              <Input id="edit-name" {...kiForm.register('name')} />
              {kiForm.formState.errors.name && (
                <p className="text-sm text-red-600">{kiForm.formState.errors.name.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditKIOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateKIMutation.isPending}>
                {updateKIMutation.isPending ? 'Updating...' : 'Update'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete KI Dialog */}
      <Dialog open={isDeleteKIOpen} onOpenChange={setIsDeleteKIOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Core Competence</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedKI?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteKIOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteKI} disabled={deleteKIMutation.isPending}>
              {deleteKIMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add KD Dialog */}
      <Dialog open={isAddKDOpen} onOpenChange={setIsAddKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Basic Competence (KD)</DialogTitle>
            <DialogDescription>Create a new basic competence</DialogDescription>
          </DialogHeader>
          <form onSubmit={kdForm.handleSubmit(handleAddKD)} className="space-y-4">
            <div>
              <Label htmlFor="core_competence_id">Core Competence *</Label>
              <select
                id="core_competence_id"
                className="w-full px-3 py-2 border rounded-md"
                {...kdForm.register('core_competence_id')}
              >
                <option value="">-- Select KI --</option>
                {coreCompetences.map((ki) => (
                  <option key={ki.id} value={ki.id}>
                    {ki.code} - {ki.name}
                  </option>
                ))}
              </select>
              {kdForm.formState.errors.core_competence_id && (
                <p className="text-sm text-red-600">{kdForm.formState.errors.core_competence_id.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="kd-name">Name *</Label>
              <Input id="kd-name" placeholder="Description" {...kdForm.register('name')} />
              {kdForm.formState.errors.name && (
                <p className="text-sm text-red-600">{kdForm.formState.errors.name.message}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="kd-code">Code *</Label>
                <Input
                  id="kd-code"
                  type="number"
                  {...kdForm.register('code', { valueAsNumber: true })}
                />
                {kdForm.formState.errors.code && (
                  <p className="text-sm text-red-600">{kdForm.formState.errors.code.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="semester">Semester *</Label>
                <select
                  id="semester"
                  className="w-full px-3 py-2 border rounded-md"
                  {...kdForm.register('semester', { valueAsNumber: true })}
                >
                  <option value={1}>Semester 1</option>
                  <option value={2}>Semester 2</option>
                </select>
                {kdForm.formState.errors.semester && (
                  <p className="text-sm text-red-600">{kdForm.formState.errors.semester.message}</p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddKDOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createKDMutation.isPending}>
                {createKDMutation.isPending ? 'Creating...' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit & Delete KD Dialogs - Similar structure to KI */}
      <Dialog open={isEditKDOpen} onOpenChange={setIsEditKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Basic Competence</DialogTitle>
            <DialogDescription>Update basic competence details</DialogDescription>
          </DialogHeader>
          <form onSubmit={kdForm.handleSubmit(handleEditKD)} className="space-y-4">
            <div>
              <Label htmlFor="edit-core_competence_id">Core Competence *</Label>
              <select
                id="edit-core_competence_id"
                className="w-full px-3 py-2 border rounded-md"
                {...kdForm.register('core_competence_id')}
              >
                <option value="">-- Select KI --</option>
                {coreCompetences.map((ki) => (
                  <option key={ki.id} value={ki.id}>
                    {ki.code} - {ki.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="edit-kd-name">Name *</Label>
              <Input id="edit-kd-name" {...kdForm.register('name')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-kd-code">Code *</Label>
                <Input
                  id="edit-kd-code"
                  type="number"
                  {...kdForm.register('code', { valueAsNumber: true })}
                />
              </div>
              <div>
                <Label htmlFor="edit-semester">Semester *</Label>
                <select
                  id="edit-semester"
                  className="w-full px-3 py-2 border rounded-md"
                  {...kdForm.register('semester', { valueAsNumber: true })}
                >
                  <option value={1}>Semester 1</option>
                  <option value={2}>Semester 2</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditKDOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateKDMutation.isPending}>
                {updateKDMutation.isPending ? 'Updating...' : 'Update'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteKDOpen} onOpenChange={setIsDeleteKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Basic Competence</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedKD?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteKDOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteKD} disabled={deleteKDMutation.isPending}>
              {deleteKDMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
