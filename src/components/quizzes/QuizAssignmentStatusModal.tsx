/**
 * Quiz Assignment Status Modal
 * Tracks the background job progress with auto-refresh
 */

import { useEffect } from 'react';
import { CheckCircle2, XCircle, Loader2, Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useQuizAssignmentStatus } from '@/hooks/use-quiz';
import type { QuizAssignment } from '@/types';

interface Props {
  assignmentId: string;
  onClose: () => void;
  onStatusChange?: (status: string) => void;
}

export function QuizAssignmentStatusModal({ assignmentId, onClose, onStatusChange }: Props) {
  const { data: assignment, isLoading } = useQuizAssignmentStatus(assignmentId);

  // Notify parent when status changes to completed
  useEffect(() => {
    if (assignment?.status === 'completed' && onStatusChange) {
      onStatusChange(assignment.status);
    }
  }, [assignment?.status, onStatusChange]);

  // Auto-close when completed (after 3 seconds)
  useEffect(() => {
    if (assignment?.status === 'completed') {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [assignment?.status, onClose]);

  const getStatusBadge = (status: QuizAssignment['status']) => {
    switch (status) {
      case 'pending':
        return (
          <Badge className="gap-1 bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      case 'processing':
        return (
          <Badge className="gap-1 bg-blue-100 text-blue-700 hover:bg-blue-100">
            <Loader2 className="h-3 w-3 animate-spin" />
            Processing
          </Badge>
        );
      case 'completed':
        return (
          <Badge className="gap-1 bg-green-100 text-green-700 hover:bg-green-100">
            <CheckCircle2 className="h-3 w-3" />
            Completed
          </Badge>
        );
      case 'failed':
        return (
          <Badge className="gap-1 bg-red-100 text-red-700 hover:bg-red-100">
            <XCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Quiz Assignment Status</DialogTitle>
          <DialogDescription>
            Tracking the background assignment process
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : assignment ? (
            <>
              {/* Status */}
              <div className="flex items-center justify-between rounded-lg border p-4">
                <span className="text-sm font-medium text-slate-700">Status</span>
                {getStatusBadge(assignment.status)}
              </div>

              {/* Progress (if processing) */}
              {assignment.status === 'processing' && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Creating quizzes...</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full animate-pulse bg-blue-600" style={{ width: '60%' }} />
                  </div>
                </div>
              )}

              {/* Results */}
              {(assignment.status === 'completed' || assignment.status === 'failed') && (
                <div className="space-y-3 rounded-lg bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Quizzes Created</span>
                    <span className="font-semibold text-green-600">
                      {assignment.quizzes_created}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Quizzes Skipped</span>
                    <span className="font-semibold text-yellow-600">
                      {assignment.quizzes_skipped}
                    </span>
                  </div>
                </div>
              )}

              {/* Error log */}
              {assignment.error_log && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-xs font-medium text-red-700">Error:</p>
                  <p className="mt-1 text-xs text-red-600">{assignment.error_log}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="space-y-1 border-t pt-3 text-xs text-slate-500">
                <p>Assigned: {new Date(assignment.assigned_at).toLocaleString()}</p>
                {assignment.completed_at && (
                  <p>Completed: {new Date(assignment.completed_at).toLocaleString()}</p>
                )}
              </div>

              {/* Auto-refresh indicator */}
              {(assignment.status === 'pending' || assignment.status === 'processing') && (
                <div className="flex items-center gap-2 rounded bg-blue-50 p-2 text-xs text-blue-700">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Auto-refreshing every 2 seconds...
                </div>
              )}
            </>
          ) : (
            <p className="text-center text-sm text-slate-500">No data available</p>
          )}

          {/* Close button */}
          {assignment?.status === 'completed' || assignment?.status === 'failed' ? (
            <Button onClick={onClose} className="w-full">
              Close
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
