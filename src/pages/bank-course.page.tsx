/**
 * Bank Course Page
 * Manage courses and quizzes with tabs
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, BookOpen, FileQuestion, Loader2, Calendar, User, ChevronLeft, ChevronRight, List, FileText, GraduationCap} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AssignCourseButton } from '@/components/courses';
import { AssignQuizButton, CreateQuizForm, EditQuizForm, ManageQuestionsDialog } from '@/components/quizzes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Course, Quiz } from '@/types';
import {
  useCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
} from '@/hooks/use-courses';
import {
  useQuizzes,
  useCreateQuiz,
  useUpdateQuiz,
  useDeleteQuiz,
} from '@/hooks/use-quiz';
import {
  useCoreCompetenceOptions, // Changed from useCoreCompetences
  useBasicCompetences,
  // KI CRUD hooks removed - KI is now fixed
  useCreateBasicCompetence,
  useUpdateBasicCompetence,
  useDeleteBasicCompetence,
} from '@/hooks/use-competence';
import type { CoreCompetenceOption, BasicCompetence } from '@/types/competence.types';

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

type CourseFormData = z.infer<typeof courseSchema>;

export function BankCoursePage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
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
  const [isManageQuestionsOpen, setIsManageQuestionsOpen] = useState(false);
  const [isDeleteQuizOpen, setIsDeleteQuizOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<string | null>(null);

  // Competence states (KI is fixed, only KD management needed)
  const [kdSearchQuery, setKdSearchQuery] = useState('');
  const [selectedKI, setSelectedKI] = useState<string>(''); // For create KD form
  const [selectedSemester, setSelectedSemester] = useState<string>('1'); // For create KD form
  const [selectedKD, setSelectedKD] = useState<BasicCompetence | null>(null);
  const [isAddKDOpen, setIsAddKDOpen] = useState(false);
  const [isEditKDOpen, setIsEditKDOpen] = useState(false);
  const [isDeleteKDOpen, setIsDeleteKDOpen] = useState(false);
  
  // Edit KD form state
  const [editKDForm, setEditKDForm] = useState({
    core_competence_code: '',
    name: '',
    code: 0,
    semester: 1 as 1 | 2,
  });

  // Reset create KD form when dialog opens
  useEffect(() => {
    if (isAddKDOpen) {
      setSelectedKI('');
      setSelectedSemester('1');
    }
  }, [isAddKDOpen]);

  // Initialize edit KD form when dialog opens (only when opening, not on selectedKD changes)
  useEffect(() => {
    if (isEditKDOpen && selectedKD) {
      setEditKDForm({
        core_competence_code: selectedKD.core_competence_code,
        name: selectedKD.name,
        code: selectedKD.code,
        semester: selectedKD.semester as 1 | 2,
      });
    }
  }, [isEditKDOpen]); // Remove selectedKD to prevent re-initialization on refetch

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

  // Competence hooks - KI is now fixed (read-only)
  const { data: coreCompetenceOptions = [] } = useCoreCompetenceOptions(); // Only need options for KD forms
  const { data: basicCompetences = [], isLoading: isLoadingKD} = useBasicCompetences();
  // KI mutation hooks removed - KI is fixed, no CRUD
  const createKDMutation = useCreateBasicCompetence();
  const updateKDMutation = useUpdateBasicCompetence();
  const deleteKDMutation = useDeleteBasicCompetence();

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

  // ✅ QUIZ HANDLERS
  const handleAddQuiz = async (data: any) => {
    await createQuizMutation.mutateAsync(data);
    setIsAddQuizOpen(false);
  };

  const handleEditQuiz = async (data: any) => {
    if (!selectedQuiz) return;
    await updateQuizMutation.mutateAsync({ id: selectedQuiz.id, data });
    setIsEditQuizOpen(false);
    setSelectedQuiz(null);
  };

  const handleDeleteQuiz = async () => {
    if (!quizToDelete) return;
    await deleteQuizMutation.mutateAsync(quizToDelete);
    setIsDeleteQuizOpen(false);
    setQuizToDelete(null);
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
          <TabsTrigger value="competence">
            <GraduationCap className="mr-2 h-4 w-4" />
            Competence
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
                              <AssignCourseButton 
                                course={course} 
                                onSuccess={async () => {
                                  // Refetch courses list
                                  await queryClient.invalidateQueries({ queryKey: ['courses'] });
                                  // Refetch dashboard and instance stats
                                  await queryClient.refetchQueries({ queryKey: ['dashboard-stats'] });
                                  await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
                                  // Refetch notifications
                                  await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
                                  await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
                                }}
                              />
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
                                  navigate(`/courses/${course.id}/teaching-materials`, {
                                    state: { course }
                                  });
                                }}
                                title="Kelola Materi/Bahan Ajar"
                              >
                                <FileText className="h-4 w-4 text-blue-600" />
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

        {/* COMPETENCE TAB */}
        <TabsContent value="competence" className="space-y-4">
          {/* Competence Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Competences</h2>
              <p className="text-sm text-slate-600">Manage your competence library</p>
            </div>
            <Button onClick={() => setIsAddKDOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add KD
            </Button>
          </div>

          {/* Competence Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search competences by name..."
                  value={kdSearchQuery}
                  onChange={(e) => setKdSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Competences Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Competences ({basicCompetences.filter(kd => 
                kd.name.toLowerCase().includes(kdSearchQuery.toLowerCase())
              ).length})</CardTitle>
              <CardDescription>Available competences in your library</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoadingKD ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                    <span className="ml-3 text-slate-600">Loading...</span>
                  </div>
                ) : basicCompetences.filter(kd => kd.name.toLowerCase().includes(kdSearchQuery.toLowerCase())).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                      <GraduationCap className="h-8 w-8 text-slate-400" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">No competences found</h3>
                    <p className="mt-2 text-sm text-slate-600">
                      {kdSearchQuery ? 'Try adjusting your search query' : 'Get started by creating your first competence'}
                    </p>
                    {!kdSearchQuery && (
                      <Button className="mt-4" onClick={() => setIsAddKDOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Competence
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>KI</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Semester</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {basicCompetences
                        .filter(kd => kd.name.toLowerCase().includes(kdSearchQuery.toLowerCase()))
                        .map((kd: BasicCompetence) => (
                        <TableRow key={kd.id}>
                          <TableCell>
                            <Badge variant="outline">KI-{kd.core_competence_code}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{kd.code}</Badge>
                          </TableCell>
                          <TableCell>{kd.name}</TableCell>
                          <TableCell>
                            <Badge variant={kd.semester === 1 ? 'default' : 'secondary'}>
                              Semester {kd.semester}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedKD(kd);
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
                      ))}
                    </TableBody>
                  </Table>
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
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="bg-green-50 text-green-700">
                                {quiz.questions_count || 0} Q
                              </Badge>
                              <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                                {quiz.total_points || 0} pts
                              </Badge>
                            </div>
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
                              <AssignQuizButton 
                                quiz={quiz}
                                onSuccess={async () => {
                                  // Refetch quizzes list
                                  await queryClient.invalidateQueries({ queryKey: ['quizzes'] });
                                  // Refetch dashboard and instance stats
                                  await queryClient.refetchQueries({ queryKey: ['dashboard-stats'] });
                                  await queryClient.refetchQueries({ queryKey: ['instance-stats'] });
                                  // Refetch notifications
                                  await queryClient.refetchQueries({ queryKey: ['notifications', 'panel'] });
                                  await queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
                                }}
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedQuiz(quiz);
                                  setIsManageQuestionsOpen(true);
                                }}
                                title="Manage questions"
                              >
                                <List className="h-4 w-4 text-blue-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedQuiz(quiz);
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
                                  setQuizToDelete(quiz.id);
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

      {/* Add Quiz Dialog - Use CreateQuizForm Component */}
      <CreateQuizForm
        isOpen={isAddQuizOpen}
        onClose={() => setIsAddQuizOpen(false)}
        onSubmit={handleAddQuiz}
        isSubmitting={createQuizMutation.isPending}
      />

      {/* Edit Quiz Dialog */}
      <Dialog open={isEditQuizOpen} onOpenChange={setIsEditQuizOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Quiz</DialogTitle>
            <DialogDescription>
              Update quiz basic information. To edit questions, use the question management feature.
            </DialogDescription>
          </DialogHeader>

          {selectedQuiz && (
            <EditQuizForm
              quiz={selectedQuiz}
              onSubmit={handleEditQuiz}
              onCancel={() => {
                setIsEditQuizOpen(false);
                setSelectedQuiz(null);
              }}
              isSubmitting={updateQuizMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Manage Questions Dialog */}
      {selectedQuiz && (
        <ManageQuestionsDialog
          quiz={selectedQuiz}
          isOpen={isManageQuestionsOpen}
          onClose={() => {
            setIsManageQuestionsOpen(false);
            setSelectedQuiz(null);
          }}
        />
      )}

      {/* Delete Quiz Dialog */}
      <Dialog open={isDeleteQuizOpen} onOpenChange={setIsDeleteQuizOpen}>
        <DialogContent onClose={() => setIsDeleteQuizOpen(false)}>
          <DialogHeader>
            <DialogTitle>Delete Quiz</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this quiz? This action cannot be undone.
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

      {/* ========== COMPETENCE DIALOGS ========== */}
      
      {/* KI CRUD Dialogs REMOVED - KI is now fixed/read-only (4 options) */}

      {/* Add KD Dialog */}
      <Dialog open={isAddKDOpen} onOpenChange={setIsAddKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Basic Competence (KD)</DialogTitle>
            <DialogDescription>Create a new basic competence</DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            
            const name = formData.get('name') as string;
            
            // Validate
            if (!selectedKI) {
              toast.error('Pilih Kompetensi Inti (KI) terlebih dahulu');
              return;
            }
            if (!name || name.length < 3) {
              toast.error('Name minimal 3 karakter');
              return;
            }
            
            // Auto-generate code: get max code for selected KI and add 1
            const kdWithSameKI = basicCompetences.filter(kd => kd.core_competence_code === selectedKI);
            const maxCode = kdWithSameKI.length > 0 
              ? Math.max(...kdWithSameKI.map(kd => kd.code))
              : 0;
            const nextCode = maxCode + 1;
            
            const form = e.currentTarget;
            createKDMutation.mutate({
              core_competence_code: selectedKI,
              name: name,
              code: nextCode,
              semester: parseInt(selectedSemester, 10) as 1 | 2,
            }, {
              onSuccess: () => {
                form.reset();
                setSelectedKI('');
                setSelectedSemester('1');
                setIsAddKDOpen(false);
                toast.success('Kompetensi Dasar berhasil dibuat');
              },
              onError: (error: any) => {
                const errorMsg = error?.response?.data?.message || error?.message || 'Unknown error';
                toast.error(`Gagal membuat KD: ${errorMsg}`);
              }
            });
          }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ki-select">Core Competence (KI) *</Label>
              {coreCompetenceOptions.length === 0 ? (
                <div className="text-sm text-slate-500 py-2">Loading KI options...</div>
              ) : (
                <Select value={selectedKI} onValueChange={setSelectedKI} required>
                  <SelectTrigger id="ki-select">
                    <SelectValue placeholder="Select KI" />
                  </SelectTrigger>
                  <SelectContent>
                    {coreCompetenceOptions.map((option: CoreCompetenceOption) => (
                      <SelectItem key={option.code} value={option.code}>
                        KI-{option.code}: {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {selectedKI && (
                <p className="text-xs text-slate-500">
                  Code will be auto-generated: {(() => {
                    const kdWithSameKI = basicCompetences.filter(kd => kd.core_competence_code === selectedKI);
                    const maxCode = kdWithSameKI.length > 0 ? Math.max(...kdWithSameKI.map(kd => kd.code)) : 0;
                    return maxCode + 1;
                  })()}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Name * (min 3 chars)</Label>
              <Input name="name" placeholder="KD description" required minLength={3} maxLength={255} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="semester-select">Semester *</Label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester} required>
                <SelectTrigger id="semester-select">
                  <SelectValue placeholder="Select Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Semester 1</SelectItem>
                  <SelectItem value="2">Semester 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddKDOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createKDMutation.isPending}>
                {createKDMutation.isPending ? 'Creating...' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit KD Dialog */}
      <Dialog open={isEditKDOpen} onOpenChange={setIsEditKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Basic Competence (KD)</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!selectedKD) return;
            updateKDMutation.mutate({
              id: selectedKD.id,
              data: editKDForm
            }, {
              onSuccess: () => setIsEditKDOpen(false)
            });
          }} className="space-y-4">
            <div className="space-y-2">
              <Label>Core Competence (KI) *</Label>
              <select 
                value={editKDForm.core_competence_code}
                onChange={(e) => setEditKDForm({...editKDForm, core_competence_code: e.target.value})}
                className="w-full px-3 py-2 border rounded-md" 
                required
              >
                {coreCompetenceOptions.map((option: CoreCompetenceOption) => (
                  <option key={option.code} value={option.code}>KI-{option.code}: {option.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input 
                value={editKDForm.name}
                onChange={(e) => setEditKDForm({...editKDForm, name: e.target.value})}
                required 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Code *</Label>
                <Input 
                  type="number" 
                  value={editKDForm.code}
                  onChange={(e) => setEditKDForm({...editKDForm, code: parseInt(e.target.value)})}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Semester *</Label>
                <select 
                  value={editKDForm.semester}
                  onChange={(e) => setEditKDForm({...editKDForm, semester: parseInt(e.target.value) as 1 | 2})}
                  className="w-full px-3 py-2 border rounded-md" 
                  required
                >
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditKDOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={updateKDMutation.isPending}>
                {updateKDMutation.isPending ? 'Updating...' : 'Update'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete KD Dialog */}
      <Dialog open={isDeleteKDOpen} onOpenChange={setIsDeleteKDOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Basic Competence</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedKD?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteKDOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => {
              if (selectedKD) {
                deleteKDMutation.mutate(selectedKD.id, {
                  onSuccess: () => setIsDeleteKDOpen(false)
                });
              }
            }} disabled={deleteKDMutation.isPending}>
              {deleteKDMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
