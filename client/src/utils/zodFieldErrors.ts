import type { ZodError } from "zod";

export type FieldErrors = Record<string, string>;

export function getZodFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}

export function clearFieldError(errors: FieldErrors, field: string): FieldErrors {
  if (!errors[field]) return errors;
  const next = { ...errors };
  delete next[field];
  return next;
}

export function clearFieldErrors(errors: FieldErrors, fields: string[]): FieldErrors {
  let next = errors;

  for (const field of fields) {
    next = clearFieldError(next, field);
  }

  return next;
}

export function getFieldErrorProps(errors: FieldErrors, field: string, baseClassName = "form-input") {
  const hasError = Boolean(errors[field]);
  return {
    className: `${baseClassName}${hasError ? " form-input--error" : ""}`,
    "aria-invalid": hasError,
    "aria-describedby": hasError ? `${field}-error` : undefined,
  };
}