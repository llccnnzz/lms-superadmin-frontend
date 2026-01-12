'use client';

import { useState, useEffect } from 'react';
import { instanceService } from '@/api/instance.service';
import { getInstanceMetadata, assignCourseToInstance } from '@/api/course.service';
import type {
  Course,
  InstanceMetadata,
  CourseAssignment,
  ClassGroupMapping,
} from '@/types/course.types';
import type { Instance } from '@/types/instance.types';
import { toast } from 'sonner';
import AssignmentStatusModal from './AssignmentStatusModal.js';

interface Props {
  course: Course;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AssignCourseWizard({ course, onClose, onSuccess }: Props) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1
  const [instances, setInstances] = useState<Instance[]>([]);
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);

  // Step 2
  const [metadata, setMetadata] = useState<InstanceMetadata | null>(null);
  const [selectedClassGroups, setSelectedClassGroups] = useState<Set<string>>(new Set());
  const [teacherMapping, setTeacherMapping] = useState<Record<string, string>>({});
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStudyYear, setSelectedStudyYear] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(1);

  // Step 3: Assignment Status
  const [assignment, setAssignment] = useState<CourseAssignment | null>(null);

  useEffect(() => {
    loadInstances();
  }, []);

  const loadInstances = async () => {
    try {
      const response: any = await instanceService.getInstances({ page: 1, page_size: 100 });
      console.log('[AssignCourseWizard] loadInstances response:', response);
      
      // Response interceptor already unwraps response.data
      // So response structure is: { status, message, data: [...instances...], meta }
      const instances = response?.data || [];
      console.log('[AssignCourseWizard] instances:', instances);
      
      setInstances(instances);
    } catch (error) {
      console.error('[AssignCourseWizard] loadInstances error:', error);
      toast.error('Failed to load instances');
      setInstances([]); // Set empty array on error to prevent undefined
    }
  };

  const handleNextToMapping = async () => {
    if (!selectedInstance) return;

    setLoading(true);
    try {
      const response = await getInstanceMetadata(course.id, selectedInstance.id);
      const data = response.data;
      setMetadata(data);

      // Auto-match subject
      const matchedSubject = data.subjects.find(
        (s: any) => s.name.toLowerCase() === course.subject.toLowerCase()
      );
      if (matchedSubject) {
        setSelectedSubject(matchedSubject.id);
      }

      // Auto-select active study year
      const activeYear = data.study_years.find((sy: any) => sy.status);
      if (activeYear) {
        setSelectedStudyYear(activeYear.id);
      }

      setStep(2);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch metadata');
    } finally {
      setLoading(false);
    }
  };

  const toggleClassGroup = (id: string) => {
    const newSet = new Set(selectedClassGroups);
    if (newSet.has(id)) {
      newSet.delete(id);
      const newMapping = { ...teacherMapping };
      delete newMapping[id];
      setTeacherMapping(newMapping);
    } else {
      newSet.add(id);
    }
    setSelectedClassGroups(newSet);
  };

  const setTeacher = (classGroupId: string, teacherId: string) => {
    setTeacherMapping({ ...teacherMapping, [classGroupId]: teacherId });
  };

  const canProceedToPreview = () => {
    if (selectedClassGroups.size === 0) return false;
    if (!selectedSubject || !selectedStudyYear) return false;
    for (const cgId of Array.from(selectedClassGroups)) {
      if (!teacherMapping[cgId]) return false;
    }
    return true;
  };

  const handleNextToSubmit = () => {
    // Backend will auto-fetch templates, no need for manual mapping
    handleSubmit();
  };

  const handleSubmit = async () => {
    if (!selectedInstance) return;

    const mappings: ClassGroupMapping[] = Array.from(selectedClassGroups).map((cgId) => ({
      class_group_id: cgId,
      teacher_id: teacherMapping[cgId],
    }));

    // Backend will automatically fetch templates with KI/KD from database
    // No need for manual mapping anymore!

    setLoading(true);
    try {
      const response = await assignCourseToInstance(course.id, {
        instance_id: selectedInstance.id,
        mapping: {
          class_groups: mappings,
          subject_id: selectedSubject,
          study_year_id: selectedStudyYear,
          semester: selectedSemester,
          // teaching_materials removed - backend auto-fetches templates
        },
      });

      toast.success('Course assignment created! Processing in background...');
      setAssignment(response.data);
      setStep(3); // Changed from 4 to 3 since we removed step 3
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign course');
    } finally {
      setLoading(false);
    }
  };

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
        bottom: 0
      }}
      onClick={onClose}
    >
        <div 
          className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'relative', zIndex: 10000 }}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-xl font-bold">Assign: {course.title}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50">
            {[1, 2, 3].map((s, idx) => (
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
                  {s === 2 && 'Mapping'}
                  {s === 3 && 'Status'}
                </div>
                {idx < 2 && (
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
          <div className="flex-1 overflow-y-auto p-6">
            {step === 1 && (
              <div className="space-y-3">
                <h3 className="font-semibold mb-4">Select Target Instance</h3>
                {!instances || instances.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading instances...</p>
                  </div>
                ) : (
                  instances.map((instance) => (
                  <div
                    key={instance.id}
                    onClick={() => setSelectedInstance(instance)}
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
                  ))
                )}
              </div>
            )}

            {step === 2 && metadata && (
              <div className="space-y-6">
                {/* Subject */}
                <div>
                  <label className="block font-semibold mb-2">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Select Subject --</option>
                    {metadata.subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name} ({subject.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Study Year & Semester */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold mb-2">
                      Study Year <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedStudyYear}
                      onChange={(e) => setSelectedStudyYear(e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Select --</option>
                      {metadata.study_years.map((sy) => (
                        <option key={sy.id} value={sy.id}>
                          {sy.year}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-2">
                      Semester <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedSemester}
                      onChange={(e) => setSelectedSemester(parseInt(e.target.value) as 1 | 2)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={1}>Semester 1</option>
                      <option value={2}>Semester 2</option>
                    </select>
                  </div>
                </div>

                {/* Class Groups */}
                <div>
                  <label className="block font-semibold mb-2">
                    Class Groups & Teachers <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {metadata.class_groups.map((cg) => (
                      <div key={cg.id} className="border rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={selectedClassGroups.has(cg.id)}
                            onChange={() => toggleClassGroup(cg.id)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <p className="font-semibold">
                              {cg.major_short} {cg.degree} {cg.name}
                            </p>
                            <p className="text-sm text-gray-600">{cg.code}</p>

                            {selectedClassGroups.has(cg.id) && (
                              <select
                                value={teacherMapping[cg.id] || ''}
                                onChange={(e) => setTeacher(cg.id, e.target.value)}
                                className="mt-2 w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">-- Select Teacher --</option>
                                {metadata.teachers.map((teacher) => (
                                  <option key={teacher.id} value={teacher.id}>
                                    {teacher.name} - {teacher.subjects.join(', ')}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preview Count */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-800">
                    Will create <strong>{selectedClassGroups.size}</strong> course(s)
                  </p>
                </div>
              </div>
            )}

            {step === 3 && assignment && (
              <AssignmentStatusModal
                assignmentId={assignment.id}
                courseName={course.title}
                instanceName={selectedInstance?.name || ''}
                onComplete={() => onSuccess()}
                onStatusChange={(status) => {
                  // Immediately refetch stats when assignment completes
                  if (status === 'completed') {
                    onSuccess();
                  }
                }}
              />
            )}
          </div>

          {/* Actions */}
          {step < 3 && (
            <div className="flex justify-between p-6 border-t bg-gray-50">
              <button
                onClick={() => (step > 1 ? setStep(step - 1) : onClose())}
                className="px-6 py-2 border rounded-lg hover:bg-white"
              >
                {step === 1 ? 'Cancel' : 'Back'}
              </button>

              <button
                onClick={
                  step === 1
                    ? handleNextToMapping
                    : handleNextToSubmit
                }
                disabled={
                  loading ||
                  (step === 1 && !selectedInstance) ||
                  (step === 2 && !canProceedToPreview())
                }
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Loading...' : step === 1 ? 'Next' : 'Assign Course'}
              </button>
            </div>
          )}
        </div>
      </div>
  );
}
