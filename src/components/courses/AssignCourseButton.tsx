'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Send } from 'lucide-react';
import type { Course } from '@/types/course.types';
import AssignCourseWizard from './AssignCourseWizard.js';

interface Props {
  course: Course;
  onSuccess?: () => void;
}

export default function AssignCourseButton({ course, onSuccess }: Props) {
  const [showWizard, setShowWizard] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowWizard(true);
  };

  const handleClose = () => {
    setShowWizard(false);
  };

  const handleSuccess = () => {
    setShowWizard(false);
    onSuccess?.();
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="inline-flex items-center justify-center h-9 w-9 rounded-md text-sm font-medium transition-colors hover:bg-green-100 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
        title="Assign to Instance"
        type="button"
      >
        <Send className="h-4 w-4 text-green-600" />
      </button>

      {mounted && showWizard && createPortal(
        <AssignCourseWizard
          course={course}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />,
        document.body
      )}
    </>
  );
}
