/**
 * Manage Questions Dialog Component
 * For adding, editing, and deleting quiz questions
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Edit2, Trash2, Save, X, Loader2, AlertCircle } from 'lucide-react';
import { useAddQuestion, useUpdateQuestion, useDeleteQuestion, useQuiz } from '@/hooks/use-quiz';
import type { Quiz, QuizQuestion } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

// Schema for adding question
const addQuestionSchema = z.object({
  question_text: z.string().min(5, 'Question must be at least 5 characters'),
  question_type: z.enum(['multiple_choice', 'multiple_select', 'essay', 'true_false']),
  points: z.number().min(0.01, 'Points must be at least 0.01'),
  order_index: z.number().min(0),
});

// Schema for editing question
const editQuestionSchema = z.object({
  question_text: z.string().min(5, 'Question must be at least 5 characters'),
  points: z.number().min(0.01, 'Points must be at least 0.01'),
  order_index: z.number().min(0),
  is_active: z.boolean(),
});

type AddQuestionFormData = z.infer<typeof addQuestionSchema>;
type EditQuestionFormData = z.infer<typeof editQuestionSchema>;

interface Props {
  quiz: Quiz;
  isOpen: boolean;
  onClose: () => void;
}

export function ManageQuestionsDialog({ quiz, isOpen, onClose }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionToDelete, setQuestionToDelete] = useState<QuizQuestion | null>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Fetch quiz detail with questions
  const { data: quizDetail, isLoading: isLoadingQuiz } = useQuiz(quiz.id);

  const addMutation = useAddQuestion();
  const updateMutation = useUpdateQuestion();
  const deleteMutation = useDeleteQuestion();

  // Form for adding question
  const addForm = useForm<AddQuestionFormData>({
    resolver: zodResolver(addQuestionSchema),
    defaultValues: {
      question_text: '',
      question_type: 'multiple_choice',
      points: 10,
      order_index: (quizDetail?.questions?.length || 0) + 1,
    },
  });

  // Form for editing question
  const editForm = useForm<EditQuestionFormData>({
    resolver: zodResolver(editQuestionSchema),
  });

  const handleAddQuestion = async (data: AddQuestionFormData) => {
    await addMutation.mutateAsync({
      quizId: quiz.id,
      data: {
        question_text: data.question_text,
        question_type: data.question_type,
        points: data.points,
        order_index: data.order_index,
        options: [], // Empty for now, user needs to use CreateQuizForm for full question creation
      },
    });
    setIsAdding(false);
    addForm.reset();
  };

  const handleEditQuestion = async (questionId: string, data: EditQuestionFormData) => {
    await updateMutation.mutateAsync({
      quizId: quiz.id,
      questionId,
      data: {
        question_text: data.question_text,
        points: data.points,
        order_index: data.order_index,
        is_active: data.is_active,
      },
    });
    setEditingQuestionId(null);
  };

  const handleDeleteQuestion = async () => {
    if (!questionToDelete) return;
    
    await deleteMutation.mutateAsync({
      quizId: quiz.id,
      questionId: questionToDelete.id,
    });
    
    setIsDeleteConfirmOpen(false);
    setQuestionToDelete(null);
  };

  const startEdit = (question: QuizQuestion) => {
    setEditingQuestionId(question.id);
    editForm.reset({
      question_text: question.question_text || '',
      points: question.points,
      order_index: question.order_index,
      is_active: question.is_active,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Manage Questions - {quiz.title}</DialogTitle>
          <DialogDescription>
            Add, edit, or delete quiz questions. Note: Editing options requires recreating the question.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Info Alert */}
          <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Limited Editing</p>
              <p className="text-xs mt-1">
                You can only edit question text, points, and order. To change question type or options, 
                please delete and recreate the question using the main quiz form.
              </p>
            </div>
          </div>

          {/* Loading State */}
          {isLoadingQuiz ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-3 text-slate-600">Loading questions...</span>
            </div>
          ) : (
            <>
              {/* Existing Questions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Questions ({quizDetail?.questions?.length || 0})
                  </h3>
                  {!isAdding && (
                    <Button size="sm" onClick={() => setIsAdding(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Question
                    </Button>
                  )}
                </div>

                {quizDetail?.questions && quizDetail.questions.length > 0 ? (
                  <div className="space-y-2">
                    {quizDetail.questions.map((question, index) => (
                      <div key={question.id} className="rounded-lg border border-slate-200 p-4 bg-white">
                        {editingQuestionId === question.id ? (
                          // Edit Mode
                          <form
                            onSubmit={editForm.handleSubmit((data) =>
                              handleEditQuestion(question.id, data)
                            )}
                            className="space-y-3"
                          >
                            <div className="grid grid-cols-2 gap-3">
                              <div className="col-span-2">
                                <Label className="text-xs">Question Text *</Label>
                                <Input
                                  {...editForm.register('question_text')}
                                  placeholder="Enter question text"
                                />
                                {editForm.formState.errors.question_text && (
                                  <p className="text-xs text-red-600 mt-1">
                                    {editForm.formState.errors.question_text.message}
                                  </p>
                                )}
                              </div>
                              <div>
                                <Label className="text-xs">Points *</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  {...editForm.register('points', { valueAsNumber: true })}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Order *</Label>
                                <Input
                                  type="number"
                                  {...editForm.register('order_index', { valueAsNumber: true })}
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={`active-${question.id}`}
                                {...editForm.register('is_active')}
                                className="h-4 w-4 rounded border-slate-300"
                              />
                              <Label htmlFor={`active-${question.id}`} className="text-xs cursor-pointer">
                                Question is active
                              </Label>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingQuestionId(null)}
                              >
                                <X className="h-3 w-3 mr-1" />
                                Cancel
                              </Button>
                              <Button type="submit" size="sm" disabled={updateMutation.isPending}>
                                {updateMutation.isPending ? (
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                ) : (
                                  <Save className="h-3 w-3 mr-1" />
                                )}
                                Save
                              </Button>
                            </div>
                          </form>
                        ) : (
                          // View Mode
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-xs font-semibold text-slate-700">
                                    Q{index + 1}
                                  </span>
                                  <Badge variant="secondary" className="text-xs">
                                    {question.question_type.replace('_', ' ')}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700">
                                    {question.points} pts
                                  </Badge>
                                  {!question.is_active && (
                                    <Badge variant="secondary" className="text-xs bg-red-50 text-red-700">
                                      Inactive
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-slate-900">
                                  {question.question_text || '(No text)'}
                                </p>
                                {question.options && question.options.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {question.options.map((opt, optIdx) => (
                                      <div
                                        key={opt.id}
                                        className={`text-xs px-2 py-1 rounded ${
                                          opt.is_correct
                                            ? 'bg-green-50 text-green-800 font-medium'
                                            : 'bg-slate-50 text-slate-700'
                                        }`}
                                      >
                                        {String.fromCharCode(65 + optIdx)}. {opt.option_text}
                                        {opt.is_correct && ' ✓'}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => startEdit(question)}
                                  title="Edit question"
                                >
                                  <Edit2 className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setQuestionToDelete(question);
                                    setIsDeleteConfirmOpen(true);
                                  }}
                                  title="Delete question"
                                >
                                  <Trash2 className="h-3 w-3 text-red-600" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-slate-600">
                    No questions yet. Add your first question to get started.
                  </div>
                )}
              </div>

              {/* Add Question Form */}
              {isAdding && (
                <div className="rounded-lg border-2 border-dashed border-blue-300 bg-blue-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-900 mb-3">Add New Question</h4>
                  <form onSubmit={addForm.handleSubmit(handleAddQuestion)} className="space-y-3">
                    <div>
                      <Label className="text-xs">Question Text *</Label>
                      <Input
                        {...addForm.register('question_text')}
                        placeholder="Enter question text"
                      />
                      {addForm.formState.errors.question_text && (
                        <p className="text-xs text-red-600 mt-1">
                          {addForm.formState.errors.question_text.message}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs">Type *</Label>
                        <select
                          {...addForm.register('question_type')}
                          className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="multiple_choice">Multiple Choice</option>
                          <option value="multiple_select">Multiple Select</option>
                          <option value="essay">Essay</option>
                          <option value="true_false">True/False</option>
                        </select>
                      </div>
                      <div>
                        <Label className="text-xs">Points *</Label>
                        <Input
                          type="number"
                          step="0.01"
                          {...addForm.register('points', { valueAsNumber: true })}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Order *</Label>
                        <Input
                          type="number"
                          {...addForm.register('order_index', { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-amber-700 bg-amber-50 rounded p-2">
                      <strong>Note:</strong> This form creates a basic question without options. 
                      For questions with options (MC/MS), you'll need to delete and recreate using the main quiz form.
                    </p>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsAdding(false);
                          addForm.reset();
                        }}
                      >
                        <X className="h-3 w-3 mr-1" />
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" disabled={addMutation.isPending}>
                        {addMutation.isPending ? (
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        ) : (
                          <Plus className="h-3 w-3 mr-1" />
                        )}
                        Add Question
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>

      {/* Delete Question Confirmation Dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Question</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this question? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {questionToDelete && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-medium text-slate-900 mb-1">
                Question to delete:
              </p>
              <p className="text-sm text-slate-700">
                {questionToDelete.question_text || '(No text)'}
              </p>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">
                  {questionToDelete.question_type.replace('_', ' ')}
                </Badge>
                <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700">
                  {questionToDelete.points} pts
                </Badge>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteConfirmOpen(false);
                setQuestionToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteQuestion}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
