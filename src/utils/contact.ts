/**
 * Pure contact and validation logic for Xenosis IT Solutions.
 * Designed to be testable with node:test.
 */

export interface ContactFormData {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  // Standard RFC-compliant relaxed email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed);
}

export function validateContactForm(data: Partial<ContactFormData>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = 'Please provide your name (at least 2 characters).';
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!data.projectType || data.projectType.trim().length === 0) {
    errors.projectType = 'Please select a project or inquiry type.';
  }

  if (!data.message || data.message.trim().length < 10) {
    errors.message = 'Please provide a brief message (at least 10 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateMailtoUrl(data: ContactFormData, targetEmail = 'info@xenosis.in'): string {
  const subject = `[Project Inquiry] ${data.projectType || 'General'} - ${data.name.trim()}`;
  const body = [
    `Name: ${data.name.trim()}`,
    `Email: ${data.email.trim()}`,
    `Service / Inquiry: ${data.projectType}`,
    '',
    'Message:',
    data.message.trim(),
    '',
    '---',
    'Sent via Xenosis IT Solutions consultation form'
  ].join('\n');

  return `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
