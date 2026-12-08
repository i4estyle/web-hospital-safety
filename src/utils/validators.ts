const UNSAFE_CHARS_REGEX = /[<>{};`\\]/;
const CODE_FORMAT_REGEX = /^[A-Z0-9-]{3,24}$/;
const PIN_FORMAT_REGEX = /^\d{6}$/;
const SSO_USER_REGEX = /^[a-zA-Z0-9._@-]{4,64}$/;

function hasControlChar(raw: string): boolean {
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127
    ) {
      return true;
    }
  }
  return false;
}

export function hasUnsafeInput(raw: string): boolean {
  return UNSAFE_CHARS_REGEX.test(raw) || hasControlChar(raw);
}

export function sanitizeText(raw: string): string {
  return raw
    .replace(/[<>{};`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateRequiredText(
  raw: string,
  minLen: number,
  maxLen: number,
): 'required' | 'invalidChars' | 'minLength' | 'maxLength' | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'required';
  }
  if (hasUnsafeInput(trimmed)) {
    return 'invalidChars';
  }
  if (trimmed.length < minLen) {
    return 'minLength';
  }
  if (trimmed.length > maxLen) {
    return 'maxLength';
  }
  return null;
}

export function validateOptionalText(
  raw: string,
  maxLen: number,
): 'invalidChars' | 'maxLength' | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (hasUnsafeInput(trimmed)) {
    return 'invalidChars';
  }
  if (trimmed.length > maxLen) {
    return 'maxLength';
  }
  return null;
}

export function validateNumericMeasurement(
  raw: string,
  minVal: number,
  maxVal: number,
): 'invalidNumber' | 'outOfRange' | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) {
    return 'invalidNumber';
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return 'invalidNumber';
  }
  if (num < minVal || num > maxVal) {
    return 'outOfRange';
  }
  return null;
}

export function validateUniqueCode(
  raw: string,
  existingCodes: string[],
): 'required' | 'invalidCode' | 'duplicateCode' | null {
  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    return 'required';
  }
  if (!CODE_FORMAT_REGEX.test(normalized)) {
    return 'invalidCode';
  }
  const isDuplicate = existingCodes.some((c) => c.trim().toUpperCase() === normalized);
  if (isDuplicate) {
    return 'duplicateCode';
  }
  return null;
}

export function validateSsoUsername(raw: string): 'required' | 'invalidEmail' | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'required';
  }
  if (!SSO_USER_REGEX.test(trimmed)) {
    return 'invalidEmail';
  }
  return null;
}

export function validateSixDigitPin(raw: string): 'required' | 'invalidPin' | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'required';
  }
  if (!PIN_FORMAT_REGEX.test(trimmed)) {
    return 'invalidPin';
  }
  return null;
}
