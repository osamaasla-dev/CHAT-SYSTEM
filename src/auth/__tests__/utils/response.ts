import type { ErrorResponse } from './types';

export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
};

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

export const isErrorResponse = (value: unknown): value is ErrorResponse => {
  if (!isRecord(value)) return false;
  if (value.status !== 'error') return false;
  if (typeof value.statusCode !== 'number') return false;
  if (!('message' in value)) return false;

  const message = value.message;
  return typeof message === 'string' || isStringArray(message);
};

export const expectErrorResponse = (text: string): ErrorResponse => {
  const parsed = parseJson(text);
  expect(isErrorResponse(parsed)).toBe(true);

  if (!isErrorResponse(parsed)) {
    throw new Error('Expected error response');
  }

  return parsed;
};

export const expectStatusIn = (status: number, options: number[]) => {
  if (!options.includes(status)) {
    throw new Error(`Expected status in ${options.join(', ')}. Got ${status}`);
  }
};
