import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, FileText, Link as LinkIcon } from 'lucide-react';
import {
  useTeachingMaterialTemplates,
  useDeleteTeachingMaterialTemplate,
} from '@/hooks/use-teaching-material-templates';
import { TeachingMaterialTemplateDialog } from './TeachingMaterialTemplateDialog';
import type { TeachingMaterialTemplate } from '@/types/teaching-material-template.types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface TeachingMaterialTemplatesListProps {
  courseId: string;
  courseTitle: string;
}

export function TeachingMaterialTemplatesList({
  courseId,
  courseTitle,
}: TeachingMaterialTemplatesListProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TeachingMaterialTemplate | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<TeachingMaterialTemplate | null>(null);

  const { data: templates, isLoading } = useTeachingMaterialTemplates(courseId);
  const deleteMutation = useDeleteTeachingMaterialTemplate();

  const handleCreate = () => {
    setSelectedTemplate(null);
    setDialogOpen(true);
  };

  const handleEdit = (template: TeachingMaterialTemplate) => {
    setSelectedTemplate(template);
    setDialogOpen(true);
  };

  const handleDeleteClick = (template: TeachingMaterialTemplate) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (templateToDelete) {
      await deleteMutation.mutateAsync({
        courseId,
        id: templateToDelete.id,
      });
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === 'youtube' || type === 'article') {
      return <LinkIcon className="h-4 w-4" />;
    }
    return <FileText className="h-4 w-4" />;
  };

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'youtube':
        return 'destructive' as const; // Red for YouTube
      case 'video':
      case 'video_course':
        return 'default' as const; // Default blue for videos
      case 'file':
      case 'image':
        return 'secondary' as const; // Gray for files/images
      case 'article':
        return 'outline' as const; // Outline for articles
      default:
        return 'secondary' as const;
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Template Materi / Bahan Ajar</CardTitle>
              <CardDescription>Course: {courseTitle}</CardDescription>
            </div>
            <Button onClick={handleCreate} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Tambah Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="text-muted-foreground">Loading...</div>
            </div>
          ) : !templates || templates.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Belum Ada Template</h3>
              <p className="text-muted-foreground mb-4">
                Tambahkan template materi untuk course ini
              </p>
              <Button onClick={handleCreate} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Tambah Template Pertama
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[70px]">Order</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Attachment</TableHead>
                  <TableHead className="text-center">Auto Share</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">{template.order_index}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{template.name}</div>
                        {template.description && (
                          <div className="text-sm text-muted-foreground line-clamp-1">
                            {template.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeBadgeVariant(template.type)} className="flex items-center gap-1 w-fit capitalize">
                        {getTypeIcon(template.type)}
                        {template.type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {template.attachment ? (
                        <div className="flex items-center gap-2">
                          {template.type === 'youtube' || template.type === 'article' ? (
                            <a
                              href={template.attachment}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline line-clamp-1"
                            >
                              {template.attachment}
                            </a>
                          ) : (
                            <span className="text-sm text-muted-foreground line-clamp-1">
                              {template.attachment}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {template.is_share ? (
                        <Badge className="bg-green-600 hover:bg-green-700 text-white">
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Shared
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Private
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(template)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(template)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Create/Edit Dialog */}
      <TeachingMaterialTemplateDialog
        courseId={courseId}
        template={selectedTemplate}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Template?</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus template "{templateToDelete?.name}"? Aksi ini tidak
              dapat dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
