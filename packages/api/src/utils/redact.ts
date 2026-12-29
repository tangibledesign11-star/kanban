const SENSITIVE_KEY =
  /password|secret|token|authorization|api[-_]?key|licen[cs]e[-_]?key|invite[-_]?code|^code$/i;

const REDACTED = "[REDACTED]";

/**
 * Returns a copy of a request input that is safe to log: values stored under
 * sensitive keys are replaced, at any depth. The original is left untouched.
 */
export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);

  if (value === null || typeof value !== "object" || value instanceof Date) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      SENSITIVE_KEY.test(key) && entry != null ? REDACTED : redact(entry),
    ]),
  );
}
