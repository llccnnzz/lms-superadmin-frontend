import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  useCreateTeachingMaterialTemplate,
  useUpdateTeachingMaterialTemplate,
} from '@/hooks/use-teaching-material-templates';
import { useCreateBasicCompetence } from '@/hooks/use-competence';
import { CompetenceSelector } from '@/components/competence/CompetenceSelector';
import type {
  TeachingMaterialTemplate,
  TeachingMaterialType,
} from '@/types/teaching-material-template.types';

interface TeachingMaterialTemplateDialogProps {
  courseId: string;
  template?: TeachingMaterialTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MATERIAL_TYPES: { value: TeachingMaterialType; label: string }[] = [
  { value: 'file', label: 'File' },
  { value: 'image', label: 'Image' },
  { value: 'audio', label: 'Audio' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'article', label: 'Article' },
  { value: 'video_course', label: 'Video Course' },
];

export function TeachingMaterialTemplateDialog({
  courseId,
  template,
  open,
  onOpenChange,
}: TeachingMaterialTemplateDialogProps) {
  const [formData, setFormData] = useState({
    type: 'youtube' as TeachingMaterialType,
    name: '',
    attachment: '',
    description: '',
    is_share: false,
    core_competence_code: '', // Changed from ID to code
    basic_competence_id: '',
  });

  // State untuk temporary KD yang dibuat dari dialog (belum submit ke backend)
  const [temporaryKD, setTemporaryKD] = useState<{
    core_competence_code: string; // Changed from ID to code
    name: string;
    code: number;
    semester: number;
  } | null>(null);

  const createMutation = useCreateTeachingMaterialTemplate();
  const updateMutation = useUpdateTeachingMaterialTemplate();
  const createKDMutation = useCreateBasicCompetence();

  const isEdit = !!template;
  const isLoading = createMutation.isPending || updateMutation.isPending || createKDMutation.isPending;

  // Reset form when dialog opens/closes or template changes
  useEffect(() => {
    if (open && template) {
      setFormData({
        type: template.type,
        name: template.name,
        attachment: template.attachment || '',
        description: template.description || '',
        is_share: template.is_share,
        core_competence_code: template.core_competence_code || '', 
        basic_competence_id: template.basic_competence_id || '',
      });
      setTemporaryKD(null); // Reset temporary KD
    } else if (open && !template) {
      setFormData({
        type: 'youtube',
        name: '',
        attachment: '',
        description: '',
        is_share: false,
        core_competence_code: '', 
        basic_competence_id: '',
      });
      setTemporaryKD(null); // Reset temporary KD
    }
  }, [open, template]);

  // Memoized competence change handler to prevent infinite loops
  const handleCompetenceChange = useCallback((value: { coreCompetenceCode: string; basicCompetenceId: string }) => {
    setFormData((prev) => ({
      ...prev,
      core_competence_code: value.coreCompetenceCode, // Changed from ID to code
      basic_competence_id: value.basicCompetenceId,
    }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: Ensure KI and KD are selected (bisa dari existing atau temporary)
    if (!formData.core_competence_code || (!formData.basic_competence_id && !temporaryKD)) {
      toast.error('Silakan pilih Kompetensi Inti dan Kompetensi Dasar');
      return;
    }

    try {
      let finalKDId = formData.basic_competence_id;

      // Step 1: Jika ada temporary KD, create KD dulu untuk dapat ID
      if (temporaryKD && !isEdit) {
        toast.info('Membuat Kompetensi Dasar baru...');
        const kdResponse = await createKDMutation.mutateAsync(temporaryKD);
        const newKD = (kdResponse as any)?.data?.data || (kdResponse as any)?.data;
        
        if (!newKD?.id) {
          toast.error('Gagal membuat Kompetensi Dasar');
          return;
        }
        
        finalKDId = newKD.id;
        toast.success('Kompetensi Dasar berhasil dibuat');
      }

      // Step 2: Create/Update template dengan KD ID (dari existing atau yang baru dibuat)
      const data = {
        type: formData.type,
        name: formData.name,
        core_competence_code: formData.core_competence_code, // Now required, not optional
        basic_competence_id: finalKDId, // Now required, not optional
        attachment: formData.attachment || undefined,
        description: formData.description || undefined,
        is_share: formData.is_share,
        // order_index tidak dikirim, auto-generated di backend
      };

      if (isEdit && template) {
        await updateMutation.mutateAsync({
          courseId,
          id: template.id,
          data,
        });
      } else {
        await createMutation.mutateAsync({
          courseId,
          data,
        });
      }

      // Wait a bit for refetch to complete
      await new Promise(resolve => setTimeout(resolve, 300));
      onOpenChange(false);
    } catch (error) {
      // Error already handled by mutation onError
      console.error('Failed to save template:', error);
    }
  };

  const needsAttachment = !['video_course'].includes(formData.type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Template Materi' : 'Tambah Template Materi'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-1">
          {/* Competence Selector (KI & KD) */}
          <div className="border rounded-lg p-4 bg-slate-50">
            <h3 className="font-semibold mb-3">Kompetensi Inti & Dasar</h3>
            <CompetenceSelector
              value={{
                coreCompetenceCode: formData.core_competence_code, // Changed from ID to code
                basicCompetenceId: formData.basic_competence_id || 'temporary-kd',
              }}
              onChange={handleCompetenceChange}
              disabled={false}
              required
              temporaryKD={temporaryKD}
              onTemporaryKDCreated={(kdData: any) => {
                // Simpan KD temporary (belum submit ke backend)
                setTemporaryKD(kdData);
                // Auto-select temporary KD
                setFormData(prev => ({
                  ...prev,
                  basic_competence_id: 'temporary-kd', // Special ID untuk temporary
                }));
              }}
            />
            {temporaryKD && (
              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                <p className="text-blue-700">
                  ℹ️ KD Baru: <strong>{temporaryKD.name}</strong> (akan dibuat saat submit)
                </p>
              </div>
            )}
          </div>

          {/* Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Jenis / Format *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) =>
                setFormData({ ...formData, type: value as TeachingMaterialType })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih jenis materi" />
              </SelectTrigger>
              <SelectContent>
                {MATERIAL_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Nama Materi *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Contoh: Video Pengenalan Matematika"
              required
            />
          </div>

          {/* Attachment (conditional) */}
          {needsAttachment && (
            <div className="space-y-2">
              <Label htmlFor="attachment">
                {formData.type === 'youtube' || formData.type === 'article'
                  ? 'URL *'
                  : 'File Path / URL'}
              </Label>
              <Input
                id="attachment"
                value={formData.attachment}
                onChange={(e) => setFormData({ ...formData, attachment: e.target.value })}
                placeholder={
                  formData.type === 'youtube'
                    ? 'https://youtube.com/watch?v=...'
                    : formData.type === 'article'
                    ? 'https://...'
                    : 'File path atau URL'
                }
                required={formData.type === 'youtube' || formData.type === 'article'}
              />
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Deskripsi materi (opsional)"
              rows={3}
            />
          </div>

          {/* Is Share */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_share"
              checked={formData.is_share}
              onChange={(e) =>
                setFormData({ ...formData, is_share: e.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label
              htmlFor="is_share"
              className="text-sm font-normal cursor-pointer"
            >
              Otomatis share ke siswa saat di-assign
            </Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Menyimpan...' : isEdit ? 'Update' : 'Buat'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
