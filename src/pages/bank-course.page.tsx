/**
 * Bank Course Page
 * Manage courses and quizzes with tabs
 */

import { useState } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Course, Quiz, QuizQuestion } from '@/types';
import {
  useCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useQuizzes,
  useCreateQuiz,
  useUpdateQuiz,
  useDeleteQuiz,
} from '@/hooks/use-courses';

// Validation schemas
const courseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
});

const quizSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
});

type CourseFormData = z.infer<typeof courseSchema>;
type QuizFormData = z.infer<typeof quizSchema>;

export function BankCoursePage() {
  // Tab state
  const [activeTab, setActiveTab] = useState('courses');

  // Course states
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isEditCourseOpen, setIsEditCourseOpen] = useState(false);
  const [isDeleteCourseOpen, setIsDeleteCourseOpen] = useState(false);

  // Quiz states
  const [quizSearchQuery, setQuizSearchQuery] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [isAddQuizOpen, setIsAddQuizOpen] = useState(false);
  const [isEditQuizOpen, setIsEditQuizOpen] = useState(false);
  const [isDeleteQuizOpen, setIsDeleteQuizOpen] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // ✅ REAL API CALLS
  const { data: coursesData } = useCourses({
    page: 1,
    page_size: 50,
    search: courseSearchQuery,
  });
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();

  const { data: quizzesData } = useQuizzes({
    page: 1,
    page_size: 50,
    search: quizSearchQuery,
  });
  const createQuizMutation = useCreateQuiz();
  const updateQuizMutation = useUpdateQuiz();
  const deleteQuizMutation = useDeleteQuiz();

  const courses = coursesData?.data || [];
  const quizzes = quizzesData?.data || [];

  // Forms
  const courseForm = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
  });

  const quizForm = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
  });

  // ✅ REAL API HANDLERS
  const handleAddCourse = async (data: CourseFormData) => {
    await createCourseMutation.mutateAsync(data);
    setIsAddCourseOpen(false);
    courseForm.reset();
  };

  const handleEditCourse = async (data: CourseFormData) => {
    if (!selectedCourse) return;
    await updateCourseMutation.mutateAsync({ id: selectedCourse.id, data });
    setIsEditCourseOpen(false);
    courseForm.reset();
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) return;
    await deleteCourseMutation.mutateAsync(selectedCourse.id);
    setIsDeleteCourseOpen(false);
    setSelectedCourse(null);
  };

  // ✅ REAL QUIZ HANDLERS
  const handleAddQuiz = async (data: QuizFormData) => {
    await createQuizMutation.mutateAsync({ ...data, questions: quizQuestions });
    setIsAddQuizOpen(false);
    quizForm.reset();
    setQuizQuestions([]);
  };

  const handleEditQuiz = async (data: QuizFormData) => {
    if (!selectedQuiz) return;
    await updateQuizMutation.mutateAsync({ id: selectedQuiz.id, data: { ...data, questions: quizQuestions } });
    setIsEditQuizOpen(false);
    quizForm.reset();
  };

  const handleDeleteQuiz = async () => {
    if (!selectedQuiz) return;
    await deleteQuizMutation.mutateAsync(selectedQuiz.id);
    setIsDeleteQuizOpen(false);
    setSelectedQuiz(null);
  };

  const addQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      {
        question: '',
        type: 'multiple_choice',
        options: ['', '', '', ''],
        correct_answer: '',
        points: 10,
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    setQuizQuestions(quizQuestions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: unknown) => {
    const updated = [...quizQuestions];
    (updated[index] as unknown as Record<string, unknown>)[field] = value;
    setQuizQuestions(updated);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Bank Course</h1>
        <p className="mt-2 text-slate-600">Manage courses and quizzes for your LMS instances</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="courses">
            <BookOpen className="mr-2 h-4 w-4" />
            Courses
          </TabsTrigger>
          <TabsTrigger value="quizzes">
            <FileQuestion className="mr-2 h-4 w-4" />
            Quizzes
          </TabsTrigger>
        </TabsList>

        {/* COURSES TAB */}
        <TabsContent value="courses" className="space-y-4">
          {/* Course Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Courses</h2>
              <p className="text-sm text-slate-600">Manage your course library</p>
            </div>
            <Button onClick={() => setIsAddCourseOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          </div>

          {/* Course Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search courses by title or description..."
                  value={courseSearchQuery}
                  onChange={(e) => setCourseSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Courses Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Courses ({courses.length})</CardTitle>
              <CardDescription>Available courses in your library</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Instances</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                            <BookOpen className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{course.title}</p>
                            <p className="text-sm text-slate-500">{course.description || 'No description'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-slate-900">{course.author_name}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{course.stats_instance_count} instances</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCourse(course);
                              courseForm.reset({
                                title: course.title,
                                description: course.description || '',
                              });
                              setIsEditCourseOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCourse(course);
                              setIsDeleteCourseOpen(true);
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* QUIZZES TAB */}
        <TabsContent value="quizzes" className="space-y-4">
          {/* Quiz Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Quizzes</h2>
              <p className="text-sm text-slate-600">Manage your quiz library</p>
            </div>
            <Button onClick={() => setIsAddQuizOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Quiz
            </Button>
          </div>

          {/* Quiz Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search quizzes by title or description..."
                  value={quizSearchQuery}
                  onChange={(e) => setQuizSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quizzes Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Quizzes ({quizzes.length})</CardTitle>
              <CardDescription>Available quizzes in your library</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Instances</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quizzes.map((quiz) => (
                    <TableRow key={quiz.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
                            <FileQuestion className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{quiz.title}</p>
                            <p className="text-sm text-slate-500">{quiz.description || 'No description'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{quiz.questions.length} questions</Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-slate-900">{quiz.author_name}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{quiz.stats_instance_count} instances</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedQuiz(quiz);
                              quizForm.reset({
                                title: quiz.title,
                                description: quiz.description || '',
                              });
                              setQuizQuestions(quiz.questions);
                              setIsEditQuizOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedQuiz(quiz);
                              setIsDeleteQuizOpen(true);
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Course Dialog */}
      <Dialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen}>
        <DialogContent onClose={() => setIsAddCourseOpen(false)}>
          <DialogHeader>
            <DialogTitle>Add New Course</DialogTitle>
            <DialogDescription>Create a new course for your library</DialogDescription>
          </DialogHeader>

          <form onSubmit={courseForm.handleSubmit(handleAddCourse)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title" required>Title</Label>
              <Input
                id="title"
                placeholder="Enter course title"
                error={courseForm.formState.errors.title?.message}
                {...courseForm.register('title')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={3}
                placeholder="Enter course description (optional)"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                {...courseForm.register('description')}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddCourseOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Course</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Course Dialog */}
      <Dialog open={isEditCourseOpen} onOpenChange={setIsEditCourseOpen}>
        <DialogContent onClose={() => setIsEditCourseOpen(false)}>
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
            <DialogDescription>Update course information</DialogDescription>
          </DialogHeader>

          <form onSubmit={courseForm.handleSubmit(handleEditCourse)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title" required>Title</Label>
              <Input
                id="edit-title"
                error={courseForm.formState.errors.title?.message}
                {...courseForm.register('title')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                rows={3}
                className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                {...courseForm.register('description')}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditCourseOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Course Dialog */}
      <Dialog open={isDeleteCourseOpen} onOpenChange={setIsDeleteCourseOpen}>
        <DialogContent onClose={() => setIsDeleteCourseOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedCourse?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteCourseOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteCourse}>
              Delete Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Quiz Dialog - Simplified version */}
      <Dialog open={isAddQuizOpen} onOpenChange={setIsAddQuizOpen}>
        <DialogContent onClose={() => setIsAddQuizOpen(false)}>
          <DialogHeader>
            <DialogTitle>Add New Quiz</DialogTitle>
            <DialogDescription>Create a new quiz for your library</DialogDescription>
          </DialogHeader>

          <form onSubmit={quizForm.handleSubmit(handleAddQuiz)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="quiz-title" required>Title</Label>
              <Input
                id="quiz-title"
                placeholder="Enter quiz title"
                error={quizForm.formState.errors.title?.message}
                {...quizForm.register('title')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quiz-description">Description</Label>
              <textarea
                id="quiz-description"
                rows={3}
                placeholder="Enter quiz description (optional)"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                {...quizForm.register('description')}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Questions ({quizQuestions.length})</Label>
                <Button type="button" size="sm" onClick={addQuestion}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Question
                </Button>
              </div>

              {quizQuestions.length > 0 && (
                <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                  {quizQuestions.map((q, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-100 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-900">Question {idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(idx)}
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </div>
                      <Input
                        placeholder="Enter question"
                        value={q.question}
                        onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                        className="mb-2"
                      />
                      <div className="text-xs text-slate-500">
                        {q.type === 'multiple_choice' && '4 options, 10 points'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddQuizOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Quiz</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Quiz Dialog - Similar to Add */}
      <Dialog open={isEditQuizOpen} onOpenChange={setIsEditQuizOpen}>
        <DialogContent onClose={() => setIsEditQuizOpen(false)}>
          <DialogHeader>
            <DialogTitle>Edit Quiz</DialogTitle>
            <DialogDescription>Update quiz information</DialogDescription>
          </DialogHeader>

          <form onSubmit={quizForm.handleSubmit(handleEditQuiz)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-quiz-title" required>Title</Label>
              <Input
                id="edit-quiz-title"
                error={quizForm.formState.errors.title?.message}
                {...quizForm.register('title')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-quiz-description">Description</Label>
              <textarea
                id="edit-quiz-description"
                rows={3}
                className="w-full rounded-lg border border-slate-200 p-2 text-sm"
                {...quizForm.register('description')}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditQuizOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Quiz Dialog */}
      <Dialog open={isDeleteQuizOpen} onOpenChange={setIsDeleteQuizOpen}>
        <DialogContent onClose={() => setIsDeleteQuizOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete Quiz</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedQuiz?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteQuizOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteQuiz}>
              Delete Quiz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
