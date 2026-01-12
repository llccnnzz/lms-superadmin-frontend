/**
 * Create Quiz Form Component
 * Complex form with dynamic questions and options
 */

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// Validation Schema
const quizSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  time_limit: z.number().min(1).optional().or(z.literal('')),
  max_attempts: z.number().min(1, 'Must be at least 1'),
  passing_score: z.number().min(0).max(100, 'Must be between 0-100'),
  show_result: z.boolean(),
  questions: z
    .array(
      z.object({
        question_text: z.string().min(3, 'Question text must be at least 3 characters'),
        question_type: z.enum(['multiple_choice', 'multiple_select', 'essay']),
        points: z.number().min(0.01, 'Points must be greater than 0'),
        order_index: z.number(),
        options: z
          .array(
            z.object({
              option_text: z.string().min(1, 'Option text cannot be empty'),
              is_correct: z.boolean(),
              order_index: z.number(),
            })
          )
          .optional(),
      })
    )
    .min(1, 'At least 1 question required')
    .refine(
      (questions) => {
        // Validate each question's options
        for (const q of questions) {
          // Check question text is not just whitespace
          if (!q.question_text || q.question_text.trim().length < 3) {
            return false;
          }
          
          if (q.question_type === 'multiple_choice' || q.question_type === 'multiple_select') {
            if (!q.options || q.options.length < 2) {
              return false; // MC/MS need at least 2 options
            }
            
            // Validate option texts are not empty
            const validOptions = q.options.filter(opt => opt.option_text && opt.option_text.trim().length > 0);
            if (validOptions.length < 2) {
              return false; // Need at least 2 valid options
            }
            
            const correctCount = q.options.filter((opt) => opt.is_correct && opt.option_text && opt.option_text.trim().length > 0).length;
            if (q.question_type === 'multiple_choice' && correctCount !== 1) {
              return false; // MC needs exactly 1 correct option with text
            }
            if (q.question_type === 'multiple_select' && correctCount < 1) {
              return false; // MS needs at least 1 correct option with text
            }
          }
        }
        return true;
      },
      {
        message: 'All questions must have text (min 3 chars) and MC/MS questions must have at least 2 valid options with at least 1 correct answer',
        path: ['questions'],
      }
    ),
});

type QuizFormData = z.infer<typeof quizSchema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: QuizFormData) => void;
  isSubmitting?: boolean;
}

export function CreateQuizForm({ isOpen, onClose, onSubmit, isSubmitting }: Props) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      description: '',
      max_attempts: 1,
      passing_score: 70,
      show_result: true,
      questions: [
        {
          question_text: '',
          question_type: 'multiple_choice',
          points: 10,
          order_index: 1,
          options: [
            { option_text: '', is_correct: false, order_index: 0 },
            { option_text: '', is_correct: false, order_index: 1 },
          ],
        },
      ],
    },
  });

  const { fields: questions, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control,
    name: 'questions',
  });

  const watchQuestions = watch('questions');

  const addQuestion = () => {
    appendQuestion({
      question_text: '',
      question_type: 'multiple_choice',
      points: 10,
      order_index: questions.length + 1,
      options: [
        { option_text: '', is_correct: false, order_index: 0 },
        { option_text: '', is_correct: false, order_index: 1 },
      ],
    });
  };

  const addOption = (questionIndex: number) => {
    const currentOptions = watchQuestions[questionIndex].options || [];
    setValue(`questions.${questionIndex}.options`, [
      ...currentOptions,
      {
        option_text: '',
        is_correct: false,
        order_index: currentOptions.length,
      },
    ]);
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const currentOptions = watchQuestions[questionIndex].options || [];
    if (currentOptions.length <= 2) {
      return; // Keep minimum 2 options
    }
    const newOptions = currentOptions.filter((_, i) => i !== optionIndex);
    setValue(`questions.${questionIndex}.options`, newOptions);
  };

  const handleQuestionTypeChange = (questionIndex: number, newType: string) => {
    setValue(`questions.${questionIndex}.question_type` as any, newType);
    
    // Add options if changing to MC/MS
    if ((newType === 'multiple_choice' || newType === 'multiple_select')) {
      const currentOptions = watchQuestions[questionIndex].options;
      if (!currentOptions || currentOptions.length === 0) {
        setValue(`questions.${questionIndex}.options`, [
          { option_text: '', is_correct: false, order_index: 0 },
          { option_text: '', is_correct: false, order_index: 1 },
        ]);
      }
    } else if (newType === 'essay') {
      // Remove options for essay questions
      setValue(`questions.${questionIndex}.options`, []);
    }
  };

  const calculateTotalPoints = () => {
    return watchQuestions.reduce((sum, q) => sum + (q.points || 0), 0);
  };

  const handleFormSubmit = (data: QuizFormData) => {
    // Trim whitespace from all text fields before submitting
    const cleanedData = {
      ...data,
      title: data.title.trim(),
      description: data.description?.trim(),
      questions: data.questions.map(q => ({
        ...q,
        question_text: q.question_text?.trim(),
        // Only include options for MC/MS questions
        options: (q.question_type === 'multiple_choice' || q.question_type === 'multiple_select')
          ? q.options?.map(opt => ({
              ...opt,
              option_text: opt.option_text?.trim(),
            }))
          : undefined,
      })),
    };
    onSubmit(cleanedData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Create New Quiz</DialogTitle>
          <DialogDescription>
            Create a quiz template with questions and options
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto space-y-6 px-1">
            {/* Basic Info */}
            <div className="space-y-4 rounded-lg border p-4">
              <h3 className="font-semibold text-lg">Basic Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="title">
                    Title <span className="text-red-500">*</span>
                  </Label>
                  <Input id="title" {...register('title')} />
                  {errors.title && (
                    <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    {...register('description')}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="time_limit">Time Limit (minutes)</Label>
                  <Input
                    id="time_limit"
                    type="number"
                    {...register('time_limit', { valueAsNumber: true })}
                  />
                </div>

                <div>
                  <Label htmlFor="max_attempts">
                    Max Attempts <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="max_attempts"
                    type="number"
                    {...register('max_attempts', { valueAsNumber: true })}
                  />
                  {errors.max_attempts && (
                    <p className="text-xs text-red-600 mt-1">{errors.max_attempts.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="passing_score">
                    Passing Score (%) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="passing_score"
                    type="number"
                    {...register('passing_score', { valueAsNumber: true })}
                  />
                  {errors.passing_score && (
                    <p className="text-xs text-red-600 mt-1">{errors.passing_score.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="show_result"
                    type="checkbox"
                    {...register('show_result')}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <Label htmlFor="show_result" className="cursor-pointer">
                    Show results to students
                  </Label>
                </div>
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Questions</h3>
                <div className="flex gap-2">
                  <Badge variant="secondary">
                    {questions.length} Question{questions.length !== 1 ? 's' : ''}
                  </Badge>
                  <Badge variant="secondary">
                    {calculateTotalPoints()} Total Points
                  </Badge>
                </div>
              </div>

              {errors.questions && (
                <div className="flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  {typeof errors.questions === 'object' && 'message' in errors.questions
                    ? errors.questions.message
                    : 'Invalid questions configuration'}
                </div>
              )}

              {questions.map((field, qIndex) => {
                const questionType = watchQuestions[qIndex]?.question_type;
                const showOptions = questionType === 'multiple_choice' || questionType === 'multiple_select';

                return (
                  <div key={field.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <Badge>Question {qIndex + 1}</Badge>
                      {questions.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(qIndex)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <Label>Question Text</Label>
                        <textarea
                          {...register(`questions.${qIndex}.question_text`)}
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                          rows={2}
                        />
                        {errors.questions?.[qIndex]?.question_text && (
                          <p className="text-xs text-red-600 mt-1">
                            {errors.questions[qIndex]?.question_text?.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label>Question Type</Label>
                        <select
                          {...register(`questions.${qIndex}.question_type`)}
                          onChange={(e) => handleQuestionTypeChange(qIndex, e.target.value)}
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        >
                          <option value="multiple_choice">Multiple Choice</option>
                          <option value="multiple_select">Multiple Select</option>
                          <option value="essay">Essay</option>
                        </select>
                      </div>

                      <div>
                        <Label>Points</Label>
                        <Input
                          type="number"
                          step="0.01"
                          {...register(`questions.${qIndex}.points`, { valueAsNumber: true })}
                        />
                      </div>
                    </div>

                    {/* Options (for MC/MS) */}
                    {showOptions && (
                      <div className="space-y-2 rounded-md bg-slate-50 p-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Options</Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => addOption(qIndex)}
                          >
                            <Plus className="h-3 w-3 mr-1" />
                            Add Option
                          </Button>
                        </div>

                        {watchQuestions[qIndex]?.options?.map((_, oIndex) => (
                          <div key={oIndex} className="flex items-center gap-2">
                            {questionType === 'multiple_choice' ? (
                              <input
                                type="radio"
                                name={`question-${qIndex}-correct`}
                                checked={watchQuestions[qIndex]?.options?.[oIndex]?.is_correct || false}
                                onChange={() => {
                                  // For radio: uncheck all options, then check this one
                                  const options = watchQuestions[qIndex]?.options || [];
                                  options.forEach((_, i) => {
                                    setValue(`questions.${qIndex}.options.${i}.is_correct`, i === oIndex);
                                  });
                                }}
                                className="h-4 w-4 border-slate-300"
                              />
                            ) : (
                              <input
                                type="checkbox"
                                {...register(`questions.${qIndex}.options.${oIndex}.is_correct`)}
                                className="h-4 w-4 rounded border-slate-300"
                              />
                            )}
                            <Input
                              placeholder={`Option ${oIndex + 1}`}
                              {...register(`questions.${qIndex}.options.${oIndex}.option_text`)}
                              className="flex-1"
                            />
                            {(watchQuestions[qIndex]?.options?.length || 0) > 2 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeOption(qIndex, oIndex)}
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        ))}
                        
                        <p className="text-xs text-slate-600 mt-2">
                          {questionType === 'multiple_choice' 
                            ? '✓ Check exactly 1 correct answer'
                            : '✓ Check at least 1 correct answer'}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

              <Button type="button" variant="outline" onClick={addQuestion} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="border-t pt-4 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Quiz'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
