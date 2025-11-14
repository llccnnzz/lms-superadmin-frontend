/**
 * Edit Quiz Form Component
 * For editing quiz basic information (not questions)
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import type { Quiz } from '@/types';

const editQuizSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(255, 'Title too long'),
  description: z.string().optional(),
  time_limit: z.number().min(1, 'Time limit must be at least 1 minute').optional().nullable(),
  max_attempts: z.number().min(1, 'Max attempts must be at least 1').optional(),
  passing_score: z.number().min(0, 'Passing score must be at least 0').max(100, 'Passing score max 100').optional(),
  show_result: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

type EditQuizFormData = z.infer<typeof editQuizSchema>;

interface Props {
  quiz: Quiz;
  onSubmit: (data: EditQuizFormData) => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function EditQuizForm({ quiz, onSubmit, onCancel, isSubmitting = false }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditQuizFormData>({
    resolver: zodResolver(editQuizSchema),
    defaultValues: {
      title: quiz.title,
      description: quiz.description || '',
      time_limit: quiz.time_limit || undefined,
      max_attempts: quiz.max_attempts,
      passing_score: quiz.passing_score,
      show_result: quiz.show_result,
      is_active: quiz.is_active,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Enter quiz title"
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          {...register('description')}
          placeholder="Enter quiz description (optional)"
          className="w-full min-h-[100px] px-3 py-2 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Time Limit */}
      <div className="space-y-2">
        <Label htmlFor="time_limit">Time Limit (minutes)</Label>
        <Input
          id="time_limit"
          type="number"
          {...register('time_limit', { valueAsNumber: true })}
          placeholder="Optional - leave empty for no limit"
          disabled={isSubmitting}
        />
        {errors.time_limit && (
          <p className="text-sm text-red-600">{errors.time_limit.message}</p>
        )}
        <p className="text-xs text-slate-500">Leave empty for unlimited time</p>
      </div>

      {/* Max Attempts & Passing Score */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="max_attempts">Max Attempts *</Label>
          <Input
            id="max_attempts"
            type="number"
            {...register('max_attempts', { valueAsNumber: true })}
            placeholder="e.g., 3"
            disabled={isSubmitting}
          />
          {errors.max_attempts && (
            <p className="text-sm text-red-600">{errors.max_attempts.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="passing_score">Passing Score (%)</Label>
          <Input
            id="passing_score"
            type="number"
            step="0.1"
            {...register('passing_score', { valueAsNumber: true })}
            placeholder="e.g., 70"
            disabled={isSubmitting}
          />
          {errors.passing_score && (
            <p className="text-sm text-red-600">{errors.passing_score.message}</p>
          )}
        </div>
      </div>

      {/* Checkboxes */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="show_result"
            {...register('show_result')}
            className="h-4 w-4 rounded border-slate-300"
            disabled={isSubmitting}
          />
          <Label htmlFor="show_result" className="cursor-pointer">
            Show results immediately after submission
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            {...register('is_active')}
            className="h-4 w-4 rounded border-slate-300"
            disabled={isSubmitting}
          />
          <Label htmlFor="is_active" className="cursor-pointer">
            Quiz is active (available for assignment)
          </Label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </div>
    </form>
  );
}
