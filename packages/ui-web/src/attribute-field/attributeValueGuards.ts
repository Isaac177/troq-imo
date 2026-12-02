import type { AttributeValue, RangeValue } from '@mungini/types';
import { isRangeValue } from '@mungini/utils';

export const asText = (value: AttributeValue | undefined): string => (typeof value === 'string' ? value : '');

export const asNullableText = (value: AttributeValue | undefined): string | null => (typeof value === 'string' && value !== '' ? value : null);

export const asNumber = (value: AttributeValue | undefined): number | null => (typeof value === 'number' ? value : null);

export const asFlag = (value: AttributeValue | undefined): boolean => value === true;

export const asCodes = (value: AttributeValue | undefined): string[] => (Array.isArray(value) ? value : []);

export const asRange = (value: AttributeValue | undefined): RangeValue | null => (isRangeValue(value) ? value : null);
