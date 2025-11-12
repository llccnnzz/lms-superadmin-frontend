/**
 * Password Strength Indicator Component
 * Real-time validation with visual feedback
 */

import { CheckCircle2, XCircle } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
  confirmPassword?: string;
  showConfirmation?: boolean;
}

interface ValidationRule {
  label: string;
  test: (password: string, confirm?: string) => boolean;
}

const validationRules: ValidationRule[] = [
  {
    label: 'Minimal 8 karakter',
    test: (password) => password.length >= 8,
  },
  {
    label: 'Mengandung huruf besar (A-Z)',
    test: (password) => /[A-Z]/.test(password),
  },
  {
    label: 'Mengandung huruf kecil (a-z)',
    test: (password) => /[a-z]/.test(password),
  },
  {
    label: 'Mengandung angka (0-9)',
    test: (password) => /[0-9]/.test(password),
  },
  {
    label: 'Mengandung simbol (!@#$%^&*)',
    test: (password) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  },
];

export function PasswordStrengthIndicator({ 
  password, 
  confirmPassword,
  showConfirmation = false 
}: PasswordStrengthIndicatorProps) {
  if (!password) return null;

  const confirmMatch = showConfirmation && confirmPassword 
    ? password === confirmPassword 
    : null;

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        {validationRules.map((rule, index) => {
          const isValid = rule.test(password);
          return (
            <div key={index} className="flex items-center gap-2 text-sm">
              {isValid ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-500" />
              )}
              <span className={isValid ? 'text-green-700' : 'text-slate-600'}>
                {rule.label}
              </span>
            </div>
          );
        })}
      </div>

      {showConfirmation && confirmPassword && (
        <div className="flex items-center gap-2 text-sm pt-2 border-t">
          {confirmMatch ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-green-700">Password cocok</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-red-500">Password tidak cocok</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
