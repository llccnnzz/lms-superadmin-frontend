/**
 * Bank Course Page
 * Manage courses and quizzes with tabs
 */

import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, FileQuestion, Loader2, Calendar, User, ChevronLeft, ChevronRight} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { AssignCourseButton } from '@/components/courses';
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
import { toast } from 'sonner';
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
  subject: z.string().min(2, 'Subject must be at least 2 characters'),
  description: z.string().optional(),
  number_of_meetings: z.number().min(1, 'Must be at least 1 meeting'),
  status: z.enum(['open', 'close']),
  core_competence_knowledge_weight: z.number().min(0).max(100),
  core_competence_skill_weight: z.number().min(0).max(100),
  presence_weight: z.number().min(0).max(100),
  quiz_weight: z.number().min(0).max(100),
  semester_assessment_weight: z.number().min(0).max(100),
}).refine(
  (data) => {
    const total = data.core_competence_knowledge_weight + 
                  data.core_competence_skill_weight + 
                  data.presence_weight + 
                  data.quiz_weight + 
                  data.semester_assessment_weight;
    return total === 100;
  },
  {
    message: 'Total weights must equal 100%',
    path: ['semester_assessment_weight'],
  }
);

const quizSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  subject: z.string().min(2, 'Subject must be at least 2 characters'),
});

type CourseFormData = z.infer<typeof courseSchema>;
type QuizFormData = z.infer<typeof quizSchema>;

// Question Modal Component (Click to open instead of hover)
function QuestionModal({ questions }: { questions: QuizQuestion[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Badge 
        variant="secondary" 
        className="bg-green-50 text-green-700 hover:bg-green-100 cursor-pointer"
        onClick={() => setIsOpen(true)}
      >
        {questions.length} Q
      </Badge>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileQuestion className="h-5 w-5 text-green-600" />
              Quiz Questions ({questions.length})
            </DialogTitle>
            <DialogDescription>
              View all questions for this quiz
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-2">
            {questions.map((q: QuizQuestion, idx: number) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-700">Question {idx + 1}:</span>
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    {q.points || 10} points
                  </Badge>
                </div>
                <p className="text-base text-slate-900 mb-3">{q.question || 'No question text'}</p>
                {q.options && q.options.length > 0 && (
                  <div className="space-y-1 mb-3">
                    <p className="text-xs font-medium text-slate-600">Options:</p>
                    {q.options.map((option, optIdx) => (
                      <div 
                        key={optIdx} 
                        className={`text-sm px-3 py-1.5 rounded ${
                          option === q.correct_answer 
                            ? 'bg-green-100 text-green-800 font-medium' 
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}. {option}
                        {option === q.correct_answer && ' ✓'}
                      </div>
                    ))}
                  </div>
                )}
                {q.correct_answer && !q.options && (
                  <div className="mt-2 rounded bg-green-50 px-3 py-2">
                    <p className="text-sm text-green-800">
                      <span className="font-medium">✓ Correct Answer:</span> {q.correct_answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function BankCoursePage() {
  const queryClient = useQueryClient();
  
  // Tab state
  const [activeTab, setActiveTab] = useState('courses');

  // Pagination states
  const [coursePage, setCoursePage] = useState(1);
  const [quizPage, setQuizPage] = useState(1);
  const itemsPerPage = 10;

  // Course states
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [debouncedCourseSearch, setDebouncedCourseSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isEditCourseOpen, setIsEditCourseOpen] = useState(false);
  const [isDeleteCourseOpen, setIsDeleteCourseOpen] = useState(false);

  // Quiz states
  const [quizSearchQuery, setQuizSearchQuery] = useState('');
  const [debouncedQuizSearch, setDebouncedQuizSearch] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [isAddQuizOpen, setIsAddQuizOpen] = useState(false);
  const [isEditQuizOpen, setIsEditQuizOpen] = useState(false);
  const [isDeleteQuizOpen, setIsDeleteQuizOpen] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // Reset pagination when search changes
  useEffect(() => {
    setCoursePage(1);
  }, [debouncedCourseSearch]);

  useEffect(() => {
    setQuizPage(1);
  }, [debouncedQuizSearch]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCourseSearch(courseSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [courseSearchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuizSearch(quizSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [quizSearchQuery]);

  // ✅ REAL API CALLS (optimized - reduced from 100 to 50)
  const { data: coursesData, isLoading: isLoadingCourses } = useCourses({
    page: 1,
    page_size: 50,
    search: debouncedCourseSearch,
  });
  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();

  const { data: quizzesData, isLoading: isLoadingQuizzes } = useQuizzes({
    page: 1,
    page_size: 50,
    search: debouncedQuizSearch,
  });
  const createQuizMutation = useCreateQuiz();
  const updateQuizMutation = useUpdateQuiz();
  const deleteQuizMutation = useDeleteQuiz();

  // coursesData and quizzesData are already arrays from the hook
  const courses = coursesData || [];
  const quizzes = quizzesData || [];

  // Pagination logic for courses
  const courseTotalPages = Math.ceil(courses.length / itemsPerPage);
  const courseStartIndex = (coursePage - 1) * itemsPerPage;
  const courseEndIndex = courseStartIndex + itemsPerPage;
  const paginatedCourses = courses.slice(courseStartIndex, courseEndIndex);

  // Pagination logic for quizzes
  const quizTotalPages = Math.ceil(quizzes.length / itemsPerPage);
  const quizStartIndex = (quizPage - 1) * itemsPerPage;
  const quizEndIndex = quizStartIndex + itemsPerPage;
  const paginatedQuizzes = quizzes.slice(quizStartIndex, quizEndIndex);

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
    // Validate at least 1 question
    if (quizQuestions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }
    console.log('🎯 Creating quiz with data:', { ...data, questions: quizQuestions });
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
                  placeholder="Search courses by title or subject..."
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
              {isLoadingCourses ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <span className="ml-3 text-slate-600">Loading courses...</span>
                </div>
              ) : courses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                    <BookOpen className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">No courses found</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {courseSearchQuery ? 'Try adjusting your search query' : 'Get started by creating your first course'}
                  </p>
                  {!courseSearchQuery && (
                    <Button className="mt-4" onClick={() => setIsAddCourseOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Course
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40%]">Course Details</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Instances</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedCourses.map((course) => (
                        <TableRow key={course.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                                <BookOpen className="h-5 w-5 text-blue-600" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-slate-900 truncate">{course.title}</p>
                                <p className="text-xs text-slate-500">ID: {course.id.slice(0, 8)}...</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className="font-normal bg-slate-100 text-slate-700">
                              {course.subject}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <User className="h-3 w-3 text-slate-400" />
                              <span className="text-sm text-slate-900">{course.author_name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{course.stats_instance_count}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <Calendar className="h-3 w-3" />
                              {new Date(course.created_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedCourse(course);
                                  courseForm.reset({
                                    title: course.title,
                                    subject: course.subject,
                                    description: course.description || '',
                                    number_of_meetings: course.number_of_meetings,
                                    status: course.status,
                                    core_competence_knowledge_weight: course.core_competence_knowledge_weight,
                                    core_competence_skill_weight: course.core_competence_skill_weight,
                                    presence_weight: course.presence_weight,
                                    quiz_weight: course.quiz_weight,
                                    semester_assessment_weight: course.semester_assessment_weight,
                                  });
                                  setIsEditCourseOpen(true);
                                }}
                                title="Edit course"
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
                                title="Delete course"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                              <AssignCourseButton 
                                course={course} 
                                onSuccess={() => {
                                  queryClient.invalidateQueries({ queryKey: ['courses'] });
                                }}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {/* Course Pagination */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                    <div className="text-sm text-slate-600">
                      Showing {courses.length > 0 ? courseStartIndex + 1 : 0}-{Math.min(courseEndIndex, courses.length)} of {courses.length} courses
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCoursePage(prev => Math.max(1, prev - 1))}
                        disabled={coursePage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      
                      {/* Page numbers */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, courseTotalPages) }, (_, i) => {
                          let pageNum;
                          if (courseTotalPages <= 5) {
                            pageNum = i + 1;
                          } else if (coursePage <= 3) {
                            pageNum = i + 1;
                          } else if (coursePage >= courseTotalPages - 2) {
                            pageNum = courseTotalPages - 4 + i;
                          } else {
                            pageNum = coursePage - 2 + i;
                          }
                          
                          return (
                            <Button
                              key={pageNum}
                              variant={coursePage === pageNum ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setCoursePage(pageNum)}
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
                        onClick={() => setCoursePage(prev => Math.min(courseTotalPages, prev + 1))}
                        disabled={coursePage === courseTotalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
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
                  placeholder="Search quizzes by title or subject..."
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
              {isLoadingQuizzes ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                  <span className="ml-3 text-slate-600">Loading quizzes...</span>
                </div>
              ) : quizzes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                    <FileQuestion className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">No quizzes found</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {quizSearchQuery ? 'Try adjusting your search query' : 'Get started by creating your first quiz'}
                  </p>
                  {!quizSearchQuery && (
                    <Button className="mt-4" onClick={() => setIsAddQuizOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Quiz
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[35%]">Quiz Details</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Questions</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Instances</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedQuizzes.map((quiz) => (
                        <TableRow key={quiz.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50">
                                <FileQuestion className="h-5 w-5 text-green-600" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-slate-900 truncate">{quiz.title}</p>
                                <p className="text-xs text-slate-500">ID: {quiz.id.slice(0, 8)}...</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className="font-normal bg-slate-100 text-slate-700">
                              {quiz.subject}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <QuestionModal questions={quiz.questions || []} />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <User className="h-3 w-3 text-slate-400" />
                              <span className="text-sm text-slate-900">{quiz.author_name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{quiz.stats_instance_count}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <Calendar className="h-3 w-3" />
                              {new Date(quiz.created_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedQuiz(quiz);
                                  quizForm.reset({
                                    title: quiz.title,
                                    subject: quiz.subject,
                                  });
                                  setQuizQuestions(quiz.questions || []);
                                  setIsEditQuizOpen(true);
                                }}
                                title="Edit quiz"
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
                                title="Delete quiz"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {/* Quiz Pagination */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                    <div className="text-sm text-slate-600">
                      Showing {quizzes.length > 0 ? quizStartIndex + 1 : 0}-{Math.min(quizEndIndex, quizzes.length)} of {quizzes.length} quizzes
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuizPage(prev => Math.max(1, prev - 1))}
                        disabled={quizPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      
                      {/* Page numbers */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, quizTotalPages) }, (_, i) => {
                          let pageNum;
                          if (quizTotalPages <= 5) {
                            pageNum = i + 1;
                          } else if (quizPage <= 3) {
                            pageNum = i + 1;
                          } else if (quizPage >= quizTotalPages - 2) {
                            pageNum = quizTotalPages - 4 + i;
                          } else {
                            pageNum = quizPage - 2 + i;
                          }
                          
                          return (
                            <Button
                              key={pageNum}
                              variant={quizPage === pageNum ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setQuizPage(pageNum)}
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
                        onClick={() => setQuizPage(prev => Math.min(quizTotalPages, prev + 1))}
                        disabled={quizPage === quizTotalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Course Dialog */}
      <Dialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen}>
        <DialogContent onClose={() => setIsAddCourseOpen(false)} className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Course</DialogTitle>
            <DialogDescription>Create a new course template for your library</DialogDescription>
          </DialogHeader>

          <form onSubmit={courseForm.handleSubmit(handleAddCourse)} className="space-y-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Enter course title (e.g., Matematika Dasar)"
                error={courseForm.formState.errors.title?.message}
                {...courseForm.register('title')}
              />
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                placeholder="Enter course subject (e.g., Mathematics, Programming)"
                error={courseForm.formState.errors.subject?.message}
                {...courseForm.register('subject')}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                placeholder="Course description..."
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                {...courseForm.register('description')}
              />
            </div>

            {/* Number of Meetings & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="number_of_meetings">Number of Meetings *</Label>
                <Input
                  id="number_of_meetings"
                  type="number"
                  min="1"
                  defaultValue={12}
                  {...courseForm.register('number_of_meetings', { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <select
                  id="status"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  {...courseForm.register('status')}
                >
                  <option value="open">Open</option>
                  <option value="close">Close</option>
                </select>
              </div>
            </div>

            {/* Assessment Weights */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-semibold mb-3">Assessment Weights (Must total 100%)</h4>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="knowledge_weight" className="text-xs">Knowledge (%)</Label>
                  <Input
                    id="knowledge_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={30}
                    {...courseForm.register('core_competence_knowledge_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="skill_weight" className="text-xs">Skill (%)</Label>
                  <Input
                    id="skill_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={25}
                    {...courseForm.register('core_competence_skill_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="presence_weight" className="text-xs">Presence (%)</Label>
                  <Input
                    id="presence_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={10}
                    {...courseForm.register('presence_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="quiz_weight" className="text-xs">Quiz (%)</Label>
                  <Input
                    id="quiz_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={20}
                    {...courseForm.register('quiz_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label htmlFor="semester_weight" className="text-xs">Semester Assessment (%)</Label>
                  <Input
                    id="semester_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    defaultValue={15}
                    {...courseForm.register('semester_assessment_weight', { valueAsNumber: true })}
                  />
                </div>
              </div>

              {courseForm.formState.errors.semester_assessment_weight && (
                <p className="text-sm text-red-600 mt-2">
                  {courseForm.formState.errors.semester_assessment_weight.message}
                </p>
              )}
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
        <DialogContent onClose={() => setIsEditCourseOpen(false)} className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
            <DialogDescription>Update course information</DialogDescription>
          </DialogHeader>

          <form onSubmit={courseForm.handleSubmit(handleEditCourse)} className="space-y-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                placeholder="Enter course title"
                error={courseForm.formState.errors.title?.message}
                {...courseForm.register('title')}
              />
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="edit-subject">Subject *</Label>
              <Input
                id="edit-subject"
                placeholder="Enter course subject"
                error={courseForm.formState.errors.subject?.message}
                {...courseForm.register('subject')}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <textarea
                id="edit-description"
                placeholder="Course description..."
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                {...courseForm.register('description')}
              />
            </div>

            {/* Number of Meetings & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-number_of_meetings">Number of Meetings *</Label>
                <Input
                  id="edit-number_of_meetings"
                  type="number"
                  min="1"
                  {...courseForm.register('number_of_meetings', { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-status">Status *</Label>
                <select
                  id="edit-status"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  {...courseForm.register('status')}
                >
                  <option value="open">Open</option>
                  <option value="close">Close</option>
                </select>
              </div>
            </div>

            {/* Assessment Weights */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-semibold mb-3">Assessment Weights (Must total 100%)</h4>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="edit-knowledge_weight" className="text-xs">Knowledge (%)</Label>
                  <Input
                    id="edit-knowledge_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...courseForm.register('core_competence_knowledge_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="edit-skill_weight" className="text-xs">Skill (%)</Label>
                  <Input
                    id="edit-skill_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...courseForm.register('core_competence_skill_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="edit-presence_weight" className="text-xs">Presence (%)</Label>
                  <Input
                    id="edit-presence_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...courseForm.register('presence_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="edit-quiz_weight" className="text-xs">Quiz (%)</Label>
                  <Input
                    id="edit-quiz_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...courseForm.register('quiz_weight', { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label htmlFor="edit-semester_weight" className="text-xs">Semester Assessment (%)</Label>
                  <Input
                    id="edit-semester_weight"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...courseForm.register('semester_assessment_weight', { valueAsNumber: true })}
                  />
                </div>
              </div>

              {courseForm.formState.errors.semester_assessment_weight && (
                <p className="text-sm text-red-600 mt-2">
                  {courseForm.formState.errors.semester_assessment_weight.message}
                </p>
              )}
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
              <Label htmlFor="quiz-subject">Subject *</Label>
              <Input
                id="quiz-subject"
                placeholder="Enter quiz subject (e.g., Mathematics, Science)"
                {...quizForm.register('subject')}
              />
              {quizForm.formState.errors.subject && (
                <p className="text-sm text-red-600">{quizForm.formState.errors.subject.message}</p>
              )}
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
                <div className="space-y-3 rounded-lg border border-slate-200 p-3 max-h-96 overflow-y-auto">
                  {quizQuestions.map((q, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Question {idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(idx)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      
                      {/* Question Text */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600">Question Text *</Label>
                        <Input
                          placeholder="Enter your question"
                          value={q.question}
                          onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                        />
                      </div>

                      {/* Points */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600">Points *</Label>
                        <Input
                          type="number"
                          min="1"
                          placeholder="10"
                          value={q.points || 10}
                          onChange={(e) => updateQuestion(idx, 'points', parseInt(e.target.value) || 10)}
                        />
                      </div>

                      {/* Options */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600 mb-1 block">Options (for multiple choice)</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {[0, 1, 2, 3].map((optIdx) => (
                            <Input
                              key={optIdx}
                              placeholder={`Option ${optIdx + 1}`}
                              value={q.options?.[optIdx] || ''}
                              onChange={(e) => {
                                const newOptions = [...(q.options || ['', '', '', ''])];
                                newOptions[optIdx] = e.target.value;
                                updateQuestion(idx, 'options', newOptions);
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Correct Answer */}
                      <div>
                        <Label className="text-xs text-slate-600">Correct Answer *</Label>
                        <Input
                          placeholder="Enter correct answer"
                          value={q.correct_answer || ''}
                          onChange={(e) => updateQuestion(idx, 'correct_answer', e.target.value)}
                        />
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

      {/* Edit Quiz Dialog - With Question Editing */}
      <Dialog open={isEditQuizOpen} onOpenChange={setIsEditQuizOpen}>
        <DialogContent onClose={() => setIsEditQuizOpen(false)} className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Quiz</DialogTitle>
            <DialogDescription>Update quiz information and questions</DialogDescription>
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
              <Label htmlFor="edit-quiz-subject">Subject *</Label>
              <Input
                id="edit-quiz-subject"
                placeholder="Enter quiz subject"
                {...quizForm.register('subject')}
              />
              {quizForm.formState.errors.subject && (
                <p className="text-sm text-red-600">{quizForm.formState.errors.subject.message}</p>
              )}
            </div>

            {/* Questions Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Questions ({quizQuestions.length})</Label>
                <Button type="button" size="sm" onClick={addQuestion}>
                  <Plus className="mr-1 h-3 w-3" />
                  Add Question
                </Button>
              </div>

              {quizQuestions.length > 0 && (
                <div className="space-y-3 rounded-lg border border-slate-200 p-3 max-h-96 overflow-y-auto">
                  {quizQuestions.map((q, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">Question {idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(idx)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      
                      {/* Question Text */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600">Question Text *</Label>
                        <Input
                          placeholder="Enter your question"
                          value={q.question}
                          onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                        />
                      </div>

                      {/* Points */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600">Points *</Label>
                        <Input
                          type="number"
                          min="1"
                          placeholder="10"
                          value={q.points || 10}
                          onChange={(e) => updateQuestion(idx, 'points', parseInt(e.target.value) || 10)}
                        />
                      </div>

                      {/* Options */}
                      <div className="mb-2">
                        <Label className="text-xs text-slate-600 mb-1 block">Options (for multiple choice)</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {[0, 1, 2, 3].map((optIdx) => (
                            <Input
                              key={optIdx}
                              placeholder={`Option ${optIdx + 1}`}
                              value={q.options?.[optIdx] || ''}
                              onChange={(e) => {
                                const newOptions = [...(q.options || ['', '', '', ''])];
                                newOptions[optIdx] = e.target.value;
                                updateQuestion(idx, 'options', newOptions);
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Correct Answer */}
                      <div>
                        <Label className="text-xs text-slate-600">Correct Answer *</Label>
                        <Input
                          placeholder="Enter correct answer"
                          value={q.correct_answer || ''}
                          onChange={(e) => updateQuestion(idx, 'correct_answer', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
