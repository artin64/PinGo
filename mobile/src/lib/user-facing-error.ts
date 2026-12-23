type ErrorWithStatus = { status?: unknown; message?: unknown };

function isErrorWithStatus(error: unknown): error is ErrorWithStatus {
  return typeof error === 'object' && error !== null && 'status' in error;
}

export function userFacingError(error: unknown, fallback = 'Something went wrong. Please try again.') {
  const message = error instanceof Error
    ? error.message.trim()
    : typeof error === 'string'
      ? error.trim()
      : isErrorWithStatus(error) && typeof error.message === 'string'
        ? error.message.trim()
        : '';
  const normalized = message.toLowerCase();
  const status = isErrorWithStatus(error) && typeof error.status === 'number' ? error.status : undefined;

  if (/invalid (email|login) credentials|incorrect email or password|email or password.*(incorrect|invalid)|invalid email or password/.test(normalized)) {
    return 'That email and password don’t match. Check them and try again.';
  }
  if (/already registered|email.*already (in use|registered)|account.*email.*already exists|user already exists/.test(normalized)) {
    return 'An account with this email already exists. Sign in or use another email.';
  }
  if (/timed?\s*out|timeout|gateway timeout|request took too long|\b(408|502|503|504)\b/.test(normalized)) {
    return 'PINGO is taking longer than usual. Wait a moment and try again.';
  }
  if (/network request failed|failed to fetch|fetch failed|networkerror|load failed|no internet|offline|can.t reach pingo|could not be refreshed/.test(normalized)) {
    return 'We couldn’t connect to PINGO. Check your internet connection and try again.';
  }
  if (/file.*too large|maximum.*upload|file size/.test(normalized) || status === 413) {
    return 'This file is too large to save. Choose a smaller file and try again.';
  }
  if (/unsupported media|unsupported file|file type/.test(normalized) || status === 415) {
    return 'This file type can’t be saved here. Choose a photo or PDF.';
  }
  if (status === 401 || /session expired|invalid token|jwt expired/.test(normalized)) {
    return 'Your session has ended. Sign in again to continue.';
  }
  if (status === 403 || /forbidden|permission denied|row-level security|not authorized/.test(normalized)) {
    return 'You don’t have access to this item.';
  }
  if (status === 404 || /not found/.test(normalized)) {
    return 'We couldn’t find this item. It may have been removed.';
  }
  if (status === 409 || /duplicate key|already changed/.test(normalized)) {
    return 'This item has changed. Refresh the screen and try again.';
  }
  if (status === 429 || status !== undefined && status >= 500) {
    return 'PINGO is having a brief pause. Wait a moment and try again.';
  }
  if (status === 400 || status === 422 || /validation error|invalid input/.test(normalized)) {
    return 'Some details need checking. Review them and try again.';
  }

  // Keep short, intentional messages from local forms; never show raw server codes or URLs.
  if (message && !/\b(4\d\d|5\d\d|[A-Z]{2,}\d{2,})\b|https?:\/\/|stack trace|traceback/i.test(message)) return message;
  return fallback;
}
