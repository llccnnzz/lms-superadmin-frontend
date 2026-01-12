/**
 * Assign Quiz Wizard Component
 * 2-step wizard for assigning quiz to instance courses
 */

import { useState, useEffect } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import { instanceService } from '@/api/instance.service';
import { useInstanceCourses, useAssignQuiz } from '@/hooks/use-quiz';
import type { Quiz, Instance, CourseFromInstance, QuizCourseAssignment } from '@/types';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { QuizAssignmentStatusModal } from './QuizAssignmentStatusModal';

interface Props {
  quiz: Quiz;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AssignQuizWizard({ quiz, onClose, onSuccess }: Props) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingInstances, setLoadingInstances] = useState(true);

  // Step 1: Select Instance
  const [instances, setInstances] = useState<Instance[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);

  // Step 2: Select Courses & Configure
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set());
  const [courseDateOverrides, setCourseDateOverrides] = useState<
    Record<string, { start_date?: string; end_date?: string }>
  >({});

  // Assignment tracking
  const [assignmentId, setAssignmentId] = useState<string | null>(null);

  // Fetch courses when instance selected
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useInstanceCourses(
    quiz.id,
    selectedInstance?.id || '',
  );

  const assignMutation = useAssignQuiz();

  // Load instances on mount
  useEffect(() => {
    loadInstances();
  }, []);

  const loadInstances = async () => {
    setLoadingInstances(true);
    try {
      const response: any = await instanceService.getInstances({ page: 1, page_size: 100 });
      
      // Response interceptor already unwraps response.data
      // So response structure is: { status, message, data: [...instances...], meta }
      const instances = response?.data || [];
      
      setInstances(instances);
    } catch (error) {
      console.error('[AssignQuizWizard] Failed to load instances:', error);
      toast.error('Failed to load instances');
      setInstances([]); // Set empty array on error to prevent undefined
    } finally {
      setLoadingInstances(false);
    }
  };

  const handleSelectInstance = (instance: Instance) => {
    setSelectedInstance(instance);
    setSelectedCourses(new Set());
    setCourseDateOverrides({});
  };

  const toggleCourseSelection = (courseId: string) => {
    const newSelection = new Set(selectedCourses);
    if (newSelection.has(courseId)) {
      newSelection.delete(courseId);
      // Remove date overrides if unchecked
      const newOverrides = { ...courseDateOverrides };
      delete newOverrides[courseId];
      setCourseDateOverrides(newOverrides);
    } else {
      newSelection.add(courseId);
    }
    setSelectedCourses(newSelection);
  };

  const handleDateChange = (courseId: string, field: 'start_date' | 'end_date', value: string) => {
    setCourseDateOverrides({
      ...courseDateOverrides,
      [courseId]: {
        ...courseDateOverrides[courseId],
        [field]: value || undefined,
      },
    });
  };

  const handleNextStep = () => {
    if (step === 1 && !selectedInstance) {
      toast.error('Please select an instance');
      return;
    }
    if (step === 2 && selectedCourses.size === 0) {
      toast.error('Please select at least one course');
      return;
    }
    setStep(step + 1);
  };

  const handleAssign = async () => {
    if (!selectedInstance || selectedCourses.size === 0) return;

    setLoading(true);
    try {
      const courseAssignments: QuizCourseAssignment[] = Array.from(selectedCourses).map(
        (courseId) => ({
          course_id: courseId,
          start_date: courseDateOverrides[courseId]?.start_date,
          end_date: courseDateOverrides[courseId]?.end_date,
        })
      );

      const response = await assignMutation.mutateAsync({
        quizId: quiz.id,
        data: {
          instance_id: selectedInstance.id,
          mapping: {
            courses: courseAssignments,
          },
        },
      });

      // Open status modal with assignment ID
      setAssignmentId(response.id);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign quiz');
    } finally {
      setLoading(false);
    }
  };

  // If assignment created, show status modal
  if (assignmentId) {
    return (
      <QuizAssignmentStatusModal
        assignmentId={assignmentId}
        onClose={() => {
          setAssignmentId(null);
          onSuccess?.();
        }}
        onStatusChange={(status) => {
          // Immediately refetch stats when assignment completes
          if (status === 'completed') {
            onSuccess?.();
          }
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{
        zIndex: 9999,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ position: 'relative', zIndex: 10000 }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold">Assign: {quiz.title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
            ×
          </button>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-50">
          {[1, 2].map((s, idx) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {s}
              </div>
              <div
                className={`flex-1 text-xs ml-2 ${
                  step >= s ? 'text-blue-600 font-medium' : 'text-gray-400'
                }`}
              >
                {s === 1 && 'Instance'}
                {s === 2 && 'Courses'}
              </div>
              {idx < 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    step > s ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Step 1: Select Instance */}
          {step === 1 && (
            <div className="space-y-3">
              <h3 className="font-semibold mb-4">Select Target Instance</h3>
              {loadingInstances ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading instances...</p>
                </div>
              ) : instances.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No instances available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {instances.map((instance) => (
                    <div
                      key={instance.id}
                      onClick={() => handleSelectInstance(instance)}
                      className={`p-4 border-2 rounded-lg cursor-pointer hover:border-blue-500 transition ${
                        selectedInstance?.id === instance.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{instance.name}</p>
                          <p className="text-sm text-gray-600">{instance.address}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            instance.status === 'online'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {instance.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Courses */}
          {step === 2 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Select Courses to Assign</Label>
                <Badge variant="secondary">{selectedCourses.size} selected</Badge>
              </div>

              {isLoadingCourses ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <span className="ml-2 text-sm text-slate-600">Loading courses...</span>
                </div>
              ) : coursesError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm text-red-700">Failed to load courses</p>
                </div>
              ) : coursesData?.courses && coursesData.courses.length > 0 ? (
                <div className="max-h-[400px] space-y-2 overflow-y-auto">
                  {coursesData.courses.map((course: CourseFromInstance) => (
                    <div key={course.id} className="space-y-2 rounded-lg border p-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedCourses.has(course.id)}
                          onChange={() => toggleCourseSelection(course.id)}
                          className="mt-1 h-4 w-4 rounded border-slate-300"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{course.title}</p>
                          <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-600">
                            <span>Subject: {course.subject}</span>
                            <span>•</span>
                            <span>Semester: {course.semester}</span>
                            <span>•</span>
                            <span>{course.study_year}</span>
                          </div>

                          {/* Optional date overrides */}
                          {selectedCourses.has(course.id) && (
                            <div className="mt-2 grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Start Date (Optional)</Label>
                                <Input
                                  type="datetime-local"
                                  value={courseDateOverrides[course.id]?.start_date || ''}
                                  onChange={(e) =>
                                    handleDateChange(course.id, 'start_date', e.target.value)
                                  }
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">End Date (Optional)</Label>
                                <Input
                                  type="datetime-local"
                                  value={courseDateOverrides[course.id]?.end_date || ''}
                                  onChange={(e) =>
                                    handleDateChange(course.id, 'end_date', e.target.value)
                                  }
                                  className="h-8 text-xs"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center">
                  <p className="text-sm text-slate-600">No courses found in this instance</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between p-6 border-t bg-gray-50">
          <button
            onClick={step === 1 ? onClose : () => setStep(1)}
            className="px-6 py-2 border rounded-lg hover:bg-white"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          <button
            onClick={step === 1 ? handleNextStep : handleAssign}
            disabled={
              loading ||
              (step === 1 && !selectedInstance) ||
              (step === 2 && selectedCourses.size === 0)
            }
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {step === 1 ? 'Loading...' : 'Assigning...'}
              </>
            ) : (
              <>
                {step === 1 ? (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                ) : (
                  'Assign Quiz'
                )}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
