// Normalized application error taxonomy.
// Ensures consistent, customer-safe error handling across services, hooks, and UI.

export const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  ABORTED: 'ABORTED',
  API_ERROR: 'API_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  CONFIG_ERROR: 'CONFIG_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  STORAGE_ERROR: 'STORAGE_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
});

export class AppError extends Error {
  constructor({
    code = ERROR_CODES.UNKNOWN_ERROR,
    message = 'Unexpected error',
    userMessage = 'Something went wrong. Please try again.',
    status = null,
    details = null,
    cause = undefined,
  } = {}) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.status = status;
    this.details = details;
  }
}

export function isAbortError(error) {
  return error?.name === 'AbortError' || error?.code === ERROR_CODES.ABORTED;
}

export function normalizeError(error, fallbackUserMessage = 'Something went wrong. Please try again.') {
  if (error instanceof AppError) return error;

  if (error?.name === 'AbortError') {
    return new AppError({
      code: ERROR_CODES.ABORTED,
      message: error.message || 'Request cancelled',
      userMessage: 'The request was cancelled.',
      cause: error,
    });
  }

  if (error?.name === 'TypeError') {
    return new AppError({
      code: ERROR_CODES.NETWORK_ERROR,
      message: error.message || 'Network request failed',
      userMessage: 'Unable to connect right now. Check your internet connection and try again.',
      cause: error,
    });
  }

  return new AppError({
    code: ERROR_CODES.UNKNOWN_ERROR,
    message: error?.message || String(error),
    userMessage: fallbackUserMessage,
    cause: error,
  });
}
