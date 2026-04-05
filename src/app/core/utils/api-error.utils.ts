export function getApiErrorMessage(error: unknown, fallback: string): string {
  const resolved = extractMessage(error);
  return resolved || fallback;
}

function extractMessage(value: unknown): string | null {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const parsed = tryParseJson(trimmed);
    if (parsed) {
      const parsedMessage = extractMessage(parsed);
      if (parsedMessage) {
        return parsedMessage;
      }
    }

    return isGenericHttpError(trimmed) ? null : trimmed;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const message = extractMessage(item);
      if (message) {
        return message;
      }
    }

    return null;
  }

  if (typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;

  for (const key of ['error', 'errors', 'data']) {
    const message = extractMessage(record[key]);
    if (message) {
      return message;
    }
  }

  for (const key of ['Message', 'message', 'title', 'error_description']) {
    const message = extractMessage(record[key]);
    if (message) {
      return message;
    }
  }

  return null;
}

function isGenericHttpError(message: string): boolean {
  return /^Http failure response for\b/i.test(message);
}

function tryParseJson(value: string): unknown | null {
  if (!(value.startsWith('{') || value.startsWith('['))) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
