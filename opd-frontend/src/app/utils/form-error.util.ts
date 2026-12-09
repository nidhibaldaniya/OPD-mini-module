import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function extractBackendErrorMessage(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred.'
): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallbackMessage;
  }

  if (error.status === 0) {
    return 'Cannot connect to the backend server at http://localhost:8080. Please ensure Spring Boot is running.';
  }

  const body = error.error as
    | { message?: string; errors?: Record<string, string> }
    | string
    | null;

  if (body && typeof body === 'object') {
    if (body.errors && typeof body.errors === 'object') {
      const details = Object.values(body.errors).filter(Boolean);
      if (details.length > 0) {
        return details.join(' | ');
      }
    }
    if (body.message) {
      return body.message;
    }
  }

  if (typeof body === 'string' && body.trim().length > 0) {
    return body;
  }

  return fallbackMessage;
}

export function nonBlankValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value === 'string' && value.trim().length === 0) {
      return { blank: true };
    }
    return null;
  };
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function notPastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value) {
      return null;
    }
    return value < getTodayIsoDate() ? { pastDate: true } : null;
  };
}
