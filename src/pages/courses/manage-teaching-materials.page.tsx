import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TeachingMaterialTemplatesList } from '@/components/courses/TeachingMaterialTemplatesList';
import type { Course } from '@/types/course.types';

interface LocationState {
  course: Course;
}

export function ManageTeachingMaterialsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;

  if (!state?.course) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
        <div className="text-muted-foreground">Course data not found</div>
        <Button onClick={() => navigate('/bank-course')}>
          Kembali ke Bank Course
        </Button>
      </div>
    );
  }

  const course = state.course;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/bank-course')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Bank Course
        </Button>
      </div>

      {/* Teaching Materials List */}
      <TeachingMaterialTemplatesList
        courseId={course.id}
        courseTitle={course.title}
      />
    </div>
  );
}
