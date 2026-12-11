import { ValidationError } from '../errors/AppError';

/**
 * Parses a positive integer route parameter.
 */
export function parseIdParam(rawId: unknown, label = 'resource'): number {
  const id = typeof rawId === 'string' ? Number(rawId) : NaN;
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError(`Invalid ${label} ID`);
  }
  return id;
}

/**
 * Validates that a value is a non-empty string and returns its trimmed text.
 */
export function parseRequiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  return value.trim();
}

/**
 * Validates an ISO 8601 date-time string and normalizes it to UTC ISO format.
 */
export function parseIsoDateTime(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`${field} must be a valid ISO date-time string`);
  }
  return parsed.toISOString();
}

/**
 * Validates a finite number >= 0 and rounds to two decimal places.
 */
export function parseNonNegativeNumber(value: unknown, field: string): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (typeof value === 'boolean' || Number.isNaN(num) || !Number.isFinite(num) || num < 0) {
    throw new ValidationError(`${field} must be a non-negative number`);
  }
  return Math.round(num * 100) / 100;
}

/**
 * Validates a whole integer >= 0.
 */
export function parseNonNegativeInteger(value: unknown, field: string): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (typeof value === 'boolean' || !Number.isInteger(num) || num < 0) {
    throw new ValidationError(`${field} must be a whole number of at least 0`);
  }
  return num;
}

/**
 * Validates a whole integer >= 1.
 */
export function parsePositiveInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new ValidationError(`${field} must be a whole number of at least 1`);
  }
  return value;
}
