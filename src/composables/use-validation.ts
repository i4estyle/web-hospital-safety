import { useI18n } from 'vue-i18n';
import {
  validateNumericMeasurement,
  validateOptionalText,
  validateRequiredText,
  validateSixDigitPin,
  validateSsoUsername,
  validateUniqueCode,
} from 'src/utils/validators';

export type QuasarRule = (val: string | number | null | undefined) => boolean | string;

export function useValidation() {
  const { t } = useI18n();

  const requiredTextRule = (minLen = 2, maxLen = 240): QuasarRule => {
    return (val) => {
      const err = validateRequiredText(String(val ?? ''), minLen, maxLen);
      if (!err) return true;
      if (err === 'minLength') return t('validation.minLength', { min: minLen });
      if (err === 'maxLength') return t('validation.maxLength', { max: maxLen });
      return t(`validation.${err}`);
    };
  };

  const optionalTextRule = (maxLen = 300): QuasarRule => {
    return (val) => {
      const err = validateOptionalText(String(val ?? ''), maxLen);
      if (!err) return true;
      if (err === 'maxLength') return t('validation.maxLength', { max: maxLen });
      return t(`validation.${err}`);
    };
  };

  const numericRangeRule = (minVal: number, maxVal: number): QuasarRule => {
    return (val) => {
      const err = validateNumericMeasurement(String(val ?? ''), minVal, maxVal);
      if (!err) return true;
      if (err === 'outOfRange') return t('validation.outOfRange', { min: minVal, max: maxVal });
      return t('validation.invalidNumber');
    };
  };

  const uniqueCodeRule = (existingCodes: string[]): QuasarRule => {
    return (val) => {
      const err = validateUniqueCode(String(val ?? ''), existingCodes);
      if (!err) return true;
      return t(`validation.${err}`);
    };
  };

  const ssoUserRule = (): QuasarRule => {
    return (val) => {
      const err = validateSsoUsername(String(val ?? ''));
      if (!err) return true;
      return t(`validation.${err}`);
    };
  };

  const pinRule = (): QuasarRule => {
    return (val) => {
      const err = validateSixDigitPin(String(val ?? ''));
      if (!err) return true;
      return t(`validation.${err}`);
    };
  };

  return {
    requiredTextRule,
    optionalTextRule,
    numericRangeRule,
    uniqueCodeRule,
    ssoUserRule,
    pinRule,
  };
}
