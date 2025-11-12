'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCourse } from '@/api/course.service';
import type { CreateCourseRequest } from '@/types/course.types';
import { toast } from 'sonner';

export default function CreateCourseForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateCourseRequest>({
    title: '',
    subject: '',
    description: '',
    number_of_meetings: 12,
    status: 'open',
    core_competence_knowledge_weight: 30,
    core_competence_skill_weight: 25,
    presence_weight: 10,
    quiz_weight: 20,
    semester_assessment_weight: 15,
  });

  // Calculate total weight
  const totalWeight =
    formData.core_competence_knowledge_weight +
    formData.core_competence_skill_weight +
    formData.presence_weight +
    formData.quiz_weight +
    formData.semester_assessment_weight;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate weights
    if (totalWeight !== 100) {
      toast.error(`Total weights must equal 100%, got ${totalWeight}%`);
      return;
    }

    setLoading(true);
    try {
      await createCourse(formData);
      toast.success('Course template created successfully!');
      navigate(`/bank-course`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Course Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Matematika Dasar"
          required
        />
      </div>

      {/* Subject */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Subject <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Matematika"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          rows={4}
          placeholder="Course description..."
        />
      </div>

      {/* Number of Meetings & Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Number of Meetings <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={formData.number_of_meetings}
            onChange={(e) =>
              setFormData({ ...formData, number_of_meetings: parseInt(e.target.value) })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Status</label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value as 'open' | 'close' })
            }
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="open">Open</option>
            <option value="close">Close</option>
          </select>
        </div>
      </div>

      {/* Assessment Weights */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4">Assessment Weights</h3>
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Total:{' '}
            <span
              className={`text-lg font-bold ${
                totalWeight === 100 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {totalWeight}%
            </span>{' '}
            {totalWeight === 100 ? '✓ Valid' : '✗ Must be 100%'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm mb-1">Knowledge Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.core_competence_knowledge_weight}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  core_competence_knowledge_weight: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Skill Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.core_competence_skill_weight}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  core_competence_skill_weight: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Presence Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.presence_weight}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  presence_weight: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Quiz Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.quiz_weight}
              onChange={(e) =>
                setFormData({ ...formData, quiz_weight: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm mb-1">Semester Assessment Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.semester_assessment_weight}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  semester_assessment_weight: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex gap-4 pt-4 border-t">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-6 py-2 border rounded-lg hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || totalWeight !== 100}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Course Template'}
        </button>
      </div>
    </form>
  );
}
