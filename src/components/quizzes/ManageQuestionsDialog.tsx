/**
 * Manage Questions Dialog Component
 * For adding, editing, and deleting quiz questions
 */

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Edit2, Trash2, Save, X, Loader2} from 'lucide-react';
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
  question_type: z.enum(['multiple_choice', 'multiple_select', 'essay']),
  points: z.number().min(0.01, 'Points must be at least 0.01'),
  order_index: z.number().min(0),
  options: z.array(
    z.object({
      option_text: z.string().min(1, 'Option text required'),
      is_correct: z.boolean(),
      order_index: z.number(),
    })
  ).optional(),
}).refine(
  (data) => {
    // Validate options for MC/MS
    if (data.question_type === 'multiple_choice' || data.question_type === 'multiple_select') {
      if (!data.options || data.options.length < 2) {
        return false;
      }
      const validOptions = data.options.filter(opt => opt.option_text && opt.option_text.trim().length > 0);
      if (validOptions.length < 2) {
        return false;
      }
      const correctCount = data.options.filter(opt => opt.is_correct && opt.option_text && opt.option_text.trim().length > 0).length;
      if (data.question_type === 'multiple_choice' && correctCount !== 1) {
        return false;
      }
      if (data.question_type === 'multiple_select' && correctCount < 1) {
        return false;
      }
    }
    return true;
  },
  {
    message: 'MC/MS questions must have at least 2 valid options with correct answers',
  }
);

// Schema for editing question
const editQuestionSchema = z.object({
  question_text: z.string().min(5, 'Question must be at least 5 characters'),
  question_type: z.enum(['multiple_choice', 'multiple_select', 'essay']),
  points: z.number().min(0.01, 'Points must be at least 0.01'),
  order_index: z.number().min(0),
  is_active: z.boolean(),
  options: z.array(
    z.object({
      option_text: z.string().min(1, 'Option text required'),
      is_correct: z.boolean(),
      order_index: z.number(),
    })
  ).optional(),
}).refine(
  (data) => {
    // Validate options for MC/MS
    if (data.question_type === 'multiple_choice' || data.question_type === 'multiple_select') {
      if (!data.options || data.options.length < 2) {
        return false;
      }
      const validOptions = data.options.filter(opt => opt.option_text && opt.option_text.trim().length > 0);
      if (validOptions.length < 2) {
        return false;
      }
      const correctCount = data.options.filter(opt => opt.is_correct && opt.option_text && opt.option_text.trim().length > 0).length;
      if (data.question_type === 'multiple_choice' && correctCount !== 1) {
        return false;
      }
      if (data.question_type === 'multiple_select' && correctCount < 1) {
        return false;
      }
    }
    return true;
  },
  {
    message: 'MC/MS questions must have at least 2 valid options with correct answers',
  }
);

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
      order_index: 1,
      options: [
        { option_text: '', is_correct: false, order_index: 0 },
        { option_text: '', is_correct: false, order_index: 1 },
      ],
    },
  });

  // Field array for add options
  const { fields: addOptionFields, append: appendAddOption, remove: removeAddOption } = useFieldArray({
    control: addForm.control,
    name: 'options',
  });

  // Form for editing question
  const editForm = useForm<EditQuestionFormData>({
    resolver: zodResolver(editQuestionSchema),
  });

  // Field array for edit options
  const { fields: editOptionFields, append: appendEditOption, remove: removeEditOption } = useFieldArray({
    control: editForm.control,
    name: 'options',
  });

  const handleAddQuestion = async (data: AddQuestionFormData) => {
    await addMutation.mutateAsync({
      quizId: quiz.id,
      data: {
        question_text: data.question_text,
        question_type: data.question_type,
        points: data.points,
        order_index: data.order_index,
        // Include options only for MC/MS
        options: (data.question_type === 'multiple_choice' || data.question_type === 'multiple_select')
          ? data.options
          : [],
      },
    });
    setIsAdding(false);
    // Reset form to default values (order_index will be set when Add Question clicked again)
    addForm.reset({
      question_text: '',
      question_type: 'multiple_choice',
      points: 10,
      order_index: 1,
      options: [
        { option_text: '', is_correct: false, order_index: 0 },
        { option_text: '', is_correct: false, order_index: 1 },
      ],
    });
  };

  const handleEditQuestion = async (questionId: string, data: EditQuestionFormData) => {
    await updateMutation.mutateAsync({
      quizId: quiz.id,
      questionId,
      data: {
        question_text: data.question_text,
        question_type: data.question_type,
        points: data.points,
        order_index: data.order_index,
        is_active: data.is_active,
        // Include options only for MC/MS
        options: (data.question_type === 'multiple_choice' || data.question_type === 'multiple_select')
          ? data.options
          : undefined,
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
      question_type: question.question_type,
      points: question.points,
      order_index: question.order_index,
      is_active: question.is_active,
      options: question.options?.map((opt, idx) => ({
        option_text: opt.option_text || '',
        is_correct: opt.is_correct,
        order_index: idx,
      })) || [],
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Manage Questions - {quiz.title}</DialogTitle>
          <DialogDescription>
            Add, edit, or delete quiz questions. You can fully edit questions including type and options.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">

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
                    <Button size="sm" onClick={() => {
                      setIsAdding(true);
                      // Set order_index to max existing order + 1
                      const existingOrders = quizDetail?.questions?.map(q => q.order_index) || [];
                      const maxOrder = existingOrders.length > 0 ? Math.max(...existingOrders) : 0;
                      const nextOrder = maxOrder + 1;
                      addForm.setValue('order_index', nextOrder);
                    }}>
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
                            <div className="space-y-3">
                              <div>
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
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <Label className="text-xs">Question Type *</Label>
                                  <select
                                    {...editForm.register('question_type')}
                                    onChange={(e) => {
                                      editForm.setValue('question_type', e.target.value as any);
                                      // Clear options if changing to essay
                                      if (e.target.value === 'essay') {
                                        editForm.setValue('options', []);
                                      } else if (editOptionFields.length === 0) {
                                        // Add default options for MC/MS
                                        appendEditOption({ option_text: '', is_correct: false, order_index: 0 });
                                        appendEditOption({ option_text: '', is_correct: false, order_index: 1 });
                                      }
                                    }}
                                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="multiple_choice">Multiple Choice</option>
                                    <option value="multiple_select">Multiple Select</option>
                                    <option value="essay">Essay</option>
                                  </select>
                                </div>
                                <div>
                                  <Label className="text-xs">Points *</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    {...editForm.register('points', { valueAsNumber: true })}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Options for MC/MS */}
                            {(editForm.watch('question_type') === 'multiple_choice' || editForm.watch('question_type') === 'multiple_select') && (
                              <div className="space-y-2 rounded-md bg-slate-50 p-3">
                                <div className="flex items-center justify-between">
                                  <Label className="text-xs">Options</Label>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => appendEditOption({ option_text: '', is_correct: false, order_index: editOptionFields.length })}
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add
                                  </Button>
                                </div>

                                {editOptionFields.map((field, oIndex) => (
                                  <div key={field.id} className="flex items-center gap-2">
                                    {editForm.watch('question_type') === 'multiple_choice' ? (
                                      <input
                                        type="radio"
                                        name={`edit-question-${question.id}-correct`}
                                        checked={editForm.watch(`options.${oIndex}.is_correct`) || false}
                                        onChange={() => {
                                          editOptionFields.forEach((_, i) => {
                                            editForm.setValue(`options.${i}.is_correct`, i === oIndex);
                                          });
                                        }}
                                        className="h-4 w-4 border-slate-300"
                                      />
                                    ) : (
                                      <input
                                        type="checkbox"
                                        {...editForm.register(`options.${oIndex}.is_correct`)}
                                        className="h-4 w-4 rounded border-slate-300"
                                      />
                                    )}
                                    <Input
                                      {...editForm.register(`options.${oIndex}.option_text`)}
                                      placeholder={`Option ${oIndex + 1}`}
                                      className="flex-1 text-xs"
                                    />
                                    {editOptionFields.length > 2 && (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeEditOption(oIndex)}
                                      >
                                        <Trash2 className="h-3 w-3 text-red-600" />
                                      </Button>
                                    )}
                                  </div>
                                ))}
                                <p className="text-xs text-slate-600 mt-2">
                                  {editForm.watch('question_type') === 'multiple_choice' 
                                    ? '✓ Select exactly 1 correct answer'
                                    : '✓ Select at least 1 correct answer'}
                                </p>
                              </div>
                            )}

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

                            {editForm.formState.errors.root && (
                              <p className="text-xs text-red-600">
                                {editForm.formState.errors.root.message}
                              </p>
                            )}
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
                                {question.options && question.options.length > 0 && 
                                 (question.question_type === 'multiple_choice' || question.question_type === 'multiple_select') && (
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
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Type *</Label>
                        <select
                          {...addForm.register('question_type')}
                          onChange={(e) => {
                            addForm.setValue('question_type', e.target.value as any);
                            // Clear or add options based on type
                            if (e.target.value === 'essay') {
                              addForm.setValue('options', []);
                            } else if (addOptionFields.length === 0) {
                              appendAddOption({ option_text: '', is_correct: false, order_index: 0 });
                              appendAddOption({ option_text: '', is_correct: false, order_index: 1 });
                            }
                          }}
                          className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="multiple_choice">Multiple Choice</option>
                          <option value="multiple_select">Multiple Select</option>
                          <option value="essay">Essay</option>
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
                    </div>

                    {/* Options for MC/MS */}
                    {(addForm.watch('question_type') === 'multiple_choice' || addForm.watch('question_type') === 'multiple_select') && (
                      <div className="space-y-2 rounded-md bg-white p-3 border border-slate-200">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold">Options *</Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => appendAddOption({ option_text: '', is_correct: false, order_index: addOptionFields.length })}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add
                          </Button>
                        </div>

                        {addOptionFields.map((field, oIndex) => (
                          <div key={field.id} className="flex items-center gap-2">
                            {addForm.watch('question_type') === 'multiple_choice' ? (
                              <input
                                type="radio"
                                name="add-question-correct"
                                checked={addForm.watch(`options.${oIndex}.is_correct`) || false}
                                onChange={() => {
                                  addOptionFields.forEach((_, i) => {
                                    addForm.setValue(`options.${i}.is_correct`, i === oIndex);
                                  });
                                }}
                                className="h-4 w-4 border-slate-300"
                              />
                            ) : (
                              <input
                                type="checkbox"
                                {...addForm.register(`options.${oIndex}.is_correct`)}
                                className="h-4 w-4 rounded border-slate-300"
                              />
                            )}
                            <Input
                              {...addForm.register(`options.${oIndex}.option_text`)}
                              placeholder={`Option ${oIndex + 1}`}
                              className="flex-1 text-xs"
                            />
                            {addOptionFields.length > 2 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeAddOption(oIndex)}
                              >
                                <Trash2 className="h-3 w-3 text-red-600" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <p className="text-xs text-slate-600 mt-2">
                          {addForm.watch('question_type') === 'multiple_choice' 
                            ? '✓ Select exactly 1 correct answer'
                            : '✓ Select at least 1 correct answer'}
                        </p>
                      </div>
                    )}

                    {addForm.formState.errors.root && (
                      <p className="text-xs text-red-600 bg-red-50 rounded p-2">
                        {addForm.formState.errors.root.message}
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsAdding(false);
                          addForm.reset({
                            question_text: '',
                            question_type: 'multiple_choice',
                            points: 10,
                            order_index: 1,
                            options: [
                              { option_text: '', is_correct: false, order_index: 0 },
                              { option_text: '', is_correct: false, order_index: 1 },
                            ],
                          });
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
