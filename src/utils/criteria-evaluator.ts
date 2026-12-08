import type { CheckStatus, ChecklistItem } from 'src/types/domain.types';

export function evaluateChecklistMeasurement(item: ChecklistItem, rawValue: string): CheckStatus {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return 'pending';
  }
  if (item.operator === 'boolean') {
    const lower = trimmed.toLowerCase();
    if (lower === 'ผ่าน' || lower === 'pass' || lower === '1' || lower === 'ปกติ') {
      return 'pass';
    }
    return 'fail';
  }
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric)) {
    return 'pending';
  }
  if (item.operator === 'gte' && item.minVal !== undefined) {
    return numeric >= item.minVal ? 'pass' : 'fail';
  }
  if (item.operator === 'lte' && item.maxVal !== undefined) {
    return numeric <= item.maxVal ? 'pass' : 'fail';
  }
  if (item.operator === 'range' && item.minVal !== undefined && item.maxVal !== undefined) {
    return numeric >= item.minVal && numeric <= item.maxVal ? 'pass' : 'fail';
  }
  if (item.operator === 'abs-lte' && item.maxVal !== undefined) {
    return Math.abs(numeric) <= item.maxVal ? 'pass' : 'fail';
  }
  return 'pending';
}

export function isChecklistRedAlertValid(item: ChecklistItem): boolean {
  if (item.status !== 'fail') {
    return true;
  }
  const hasCause = item.investigating || item.cause.trim().length >= 3;
  const hasRecommendation = item.recommendation.trim().length >= 3;
  return hasCause && hasRecommendation;
}
