/**
 * Assign Quiz Button Component
 * Simple wrapper that opens the assignment wizard
 */

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AssignQuizWizard } from './AssignQuizWizard';
import { toast } from 'sonner';
import type { Quiz } from '@/types';

interface Props {
  quiz: Quiz;
  onSuccess?: () => void;
}

export function AssignQuizButton({ quiz, onSuccess }: Props) {
  const [showWizard, setShowWizard] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClick = () => {
    // Validate quiz has at least 1 question
    if (!quiz.questions_count || quiz.questions_count === 0) {
      toast.error('Cannot assign quiz without questions. Please add questions first.');
      return;
    }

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
      <Button
        size="sm"
        variant="ghost"
        onClick={handleClick}
        title="Assign to Instance"
      >
        <Send className="h-4 w-4 text-green-600" />
      </Button>

      {mounted && showWizard && createPortal(
        <AssignQuizWizard
          quiz={quiz}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />,
        document.body
      )}
    </>
  );
}
