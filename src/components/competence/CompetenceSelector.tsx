/**
 * Competence Selector Component
 * Component for selecting Core Competence (KI) and Basic Competence (KD)
 * with option to create new KD
 */

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import {
  useCoreCompetenceOptions,
  useBasicCompetences,
} from '@/hooks/use-competence';
import { CreateBasicCompetenceDialog } from './CreateBasicCompetenceDialog';
import type { CoreCompetenceOption } from '@/types/competence.types';

interface CompetenceSelectorProps {
  value: {
    coreCompetenceCode?: string; // Changed from ID to code
    basicCompetenceId?: string;
  };
  onChange: (value: {
    coreCompetenceCode: string; // Changed from ID to code
    basicCompetenceId: string;
  }) => void;
  disabled?: boolean;
  required?: boolean;
  temporaryKD?: {
    core_competence_code: string; // Changed from ID to code
    name: string;
    code: number;
    semester: number;
  } | null;
  onTemporaryKDCreated?: (kdData: {
    core_competence_code: string; // Changed from ID to code
    name: string;
    code: number;
    semester: number;
  }) => void;
}

export function CompetenceSelector({
  value,
  onChange,
  disabled = false,
  required = false,
  temporaryKD,
  onTemporaryKDCreated,
}: CompetenceSelectorProps) {
  const [selectedKI, setSelectedKI] = useState(value.coreCompetenceCode || '');
  const [selectedKD, setSelectedKD] = useState(value.basicCompetenceId || '');
  const [showCreateKDDialog, setShowCreateKDDialog] = useState(false);

  // Fetch Core Competence Options (Fixed 4 KI)
  const {
    data: coreCompetenceOptionsData,
    isLoading: isLoadingKI,
    error: errorKI,
  } = useCoreCompetenceOptions();

  // Fetch Basic Competences (KD) filtered by KI from superadmin DB
  const {
    data: basicCompetencesData,
    isLoading: isLoadingKD,
    error: errorKD,
  } = useBasicCompetences(selectedKI || undefined);

  const coreCompetenceOptions = coreCompetenceOptionsData || [];
  const basicCompetences = basicCompetencesData || [];
  
  // Merge temporary KD dengan existing KD untuk ditampilkan di dropdown
  const displayedKD = temporaryKD
    ? [
        ...basicCompetences,
        {
          id: 'temporary-kd',
          name: temporaryKD.name,
          code: temporaryKD.code,
          semester: temporaryKD.semester,
          core_competence_code: temporaryKD.core_competence_code,
        },
      ]
    : basicCompetences;

  const handleKIChange = (kiId: string) => {
    setSelectedKI(kiId);
    setSelectedKD(''); // Reset KD when KI changes
    // Immediately notify parent
    onChange({
      coreCompetenceCode: kiId,
      basicCompetenceId: '',
    });
  };

  const handleKDChange = (kdId: string) => {
    setSelectedKD(kdId);
    // Immediately notify parent
    onChange({
      coreCompetenceCode: selectedKI,
      basicCompetenceId: kdId,
    });
  };

  const handleKDCreated = (newKDData: any) => {
    // Jika ada callback untuk temporary KD, gunakan itu (untuk teaching material)
    if (onTemporaryKDCreated && typeof newKDData === 'object' && 'name' in newKDData) {
      // Temporary mode: simpan data KD tanpa create ke backend
      onTemporaryKDCreated(newKDData);
    } else if (typeof newKDData === 'string') {
      // Normal mode: KD sudah dibuat, dapat ID
      setSelectedKD(newKDData);
      onChange({
        coreCompetenceCode: selectedKI,
        basicCompetenceId: newKDData,
      });
    }
  };

  if (errorKI) {
    return (
      <div className="flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
        <AlertCircle className="h-4 w-4 flex-shrink-0" />
        <span>Gagal memuat Kompetensi Inti. Pastikan instance online.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Core Competence (KI) Selector */}
      <div className="space-y-2">
        <Label htmlFor="core-competence">
          Kompetensi Inti (KI) {required && <span className="text-red-500">*</span>}
        </Label>
        {isLoadingKI ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat Kompetensi Inti...
          </div>
        ) : (
          <Select
            value={selectedKI}
            onValueChange={handleKIChange}
            disabled={disabled}
          >
            <SelectTrigger id="core-competence">
              <SelectValue placeholder="Pilih Kompetensi Inti" />
            </SelectTrigger>
            <SelectContent>
              {coreCompetenceOptions.length === 0 ? (
                <div className="px-2 py-6 text-center text-sm text-slate-500">
                  Tidak ada Kompetensi Inti tersedia
                </div>
              ) : (
                coreCompetenceOptions.map((option: CoreCompetenceOption) => (
                  <SelectItem key={option.code} value={option.code}>
                    KI-{option.code}: {option.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        )}
        {coreCompetenceOptions.length === 0 && !isLoadingKI && (
          <p className="text-sm text-red-600">
            ⚠️ Tidak ada Kompetensi Inti tersedia. Silakan buat KI terlebih dahulu di tab Competence.
          </p>
        )}
      </div>

      {/* Basic Competence (KD) Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="basic-competence">
            Kompetensi Dasar (KD) {required && <span className="text-red-500">*</span>}
          </Label>
          {selectedKI && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateKDDialog(true)}
              disabled={disabled}
            >
              <Plus className="mr-1 h-3 w-3" />
              Buat KD Baru
            </Button>
          )}
        </div>

        {!selectedKI ? (
          <p className="text-sm text-slate-500">
            Pilih Kompetensi Inti terlebih dahulu
          </p>
        ) : isLoadingKD ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat Kompetensi Dasar...
          </div>
        ) : errorKD ? (
          <div className="flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>Gagal memuat Kompetensi Dasar</span>
          </div>
        ) : (
          <Select
            value={selectedKD}
            onValueChange={handleKDChange}
            disabled={disabled}
          >
            <SelectTrigger id="basic-competence">
              <SelectValue placeholder="Pilih Kompetensi Dasar" />
            </SelectTrigger>
            <SelectContent>
              {displayedKD.length === 0 ? (
                <div className="px-2 py-6 text-center text-sm text-slate-500">
                  Belum ada Kompetensi Dasar
                </div>
              ) : (
                displayedKD.map((bc: any) => (
                  <SelectItem key={bc.id} value={bc.id}>
                    {bc.code}.{bc.semester} - {bc.name}
                    {bc.id === 'temporary-kd' && (
                      <span className="ml-2 text-xs text-blue-600">(baru)</span>
                    )}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        )}

        {selectedKI && displayedKD.length === 0 && !isLoadingKD && (
          <p className="text-sm text-amber-600">
            ⚠️ Belum ada Kompetensi Dasar untuk KI ini. Klik "Buat KD Baru" untuk menambahkan.
          </p>
        )}
      </div>

      {/* Create KD Dialog */}
      <CreateBasicCompetenceDialog
        open={showCreateKDDialog}
        onOpenChange={setShowCreateKDDialog}
        preSelectedCoreCompetenceCode={selectedKI}
        coreCompetenceOptions={coreCompetenceOptions}
        onSuccess={handleKDCreated}
        useTemporaryMode={!!onTemporaryKDCreated}
      />
    </div>
  );
}
