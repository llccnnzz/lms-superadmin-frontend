'use client';

import { useState, useEffect } from 'react';
import { getAssignmentStatus } from '@/api/course.service';
import type { CourseAssignment } from '@/types/course.types';

interface Props {
  assignmentId: string;
  courseName: string;
  instanceName: string;
  onComplete: () => void;
  onStatusChange?: (status: string) => void;
}

export default function AssignmentStatusModal({
  assignmentId,
  courseName,
  instanceName,
  onComplete,
  onStatusChange,
}: Props) {
  const [assignment, setAssignment] = useState<CourseAssignment | null>(null);
  const [polling, setPolling] = useState(true);
  const [hasNotifiedCompletion, setHasNotifiedCompletion] = useState(false);

  useEffect(() => {
    fetchStatus();

    const interval = setInterval(() => {
      if (polling) {
        fetchStatus();
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [assignmentId, polling]);

  const fetchStatus = async () => {
    try {
      const response = await getAssignmentStatus(assignmentId);
      const data = response.data;
      setAssignment(data);

      if (data.status === 'completed' || data.status === 'failed') {
        setPolling(false);
        
        // Notify parent component when status changes to completed (only once)
        if (!hasNotifiedCompletion && onStatusChange) {
          setHasNotifiedCompletion(true);
          onStatusChange(data.status);
        }
      }
    } catch (error) {
      // Silently fail - status will retry in next poll
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '⚙️';
      case 'completed':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '❓';
    }
  };

  if (!assignment) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading assignment status...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-6xl mb-4">{getStatusIcon(assignment.status)}</div>
        <h3 className="text-2xl font-bold mb-2">Assignment Status</h3>
        <span
          className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
            assignment.status
          )}`}
        >
          {assignment.status.toUpperCase()}
        </span>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-600">Course:</span>
          <span className="font-semibold">{courseName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Instance:</span>
          <span className="font-semibold">{instanceName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Assigned At:</span>
          <span className="font-semibold">
            {new Date(assignment.assigned_at).toLocaleString()}
          </span>
        </div>
        {assignment.completed_at && (
          <div className="flex justify-between">
            <span className="text-gray-600">Completed At:</span>
            <span className="font-semibold">
              {new Date(assignment.completed_at).toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {(assignment.status === 'completed' || assignment.status === 'failed') && (
        <div className="bg-white p-6 rounded-lg border-2 border-gray-200 space-y-3">
          <h4 className="font-semibold text-lg">Results</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">
                {assignment.courses_created}
              </p>
              <p className="text-sm text-gray-600">Courses Created</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-3xl font-bold text-yellow-600">
                {assignment.courses_skipped}
              </p>
              <p className="text-sm text-gray-600">Courses Skipped</p>
            </div>
          </div>

          {assignment.error_log && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm font-semibold text-red-800 mb-2">Error:</p>
              <p className="text-sm text-red-700">{assignment.error_log}</p>
            </div>
          )}
        </div>
      )}

      {assignment.status === 'processing' && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-gray-600">Processing assignment...</p>
          <p className="text-sm text-gray-500 mt-2">
            Creating courses via SSH. This may take a few moments.
          </p>
        </div>
      )}

      {(assignment.status === 'completed' || assignment.status === 'failed') && (
        <div className="text-center pt-4">
          <button
            onClick={onComplete}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
          >
            Close
          </button>
        </div>
      )}

      {polling && assignment.status === 'pending' && (
        <div className="text-center text-sm text-gray-500">
          <p>Waiting for background job to start...</p>
          <p className="mt-1">Status updates automatically every 3 seconds</p>
        </div>
      )}
    </div>
  );
}
