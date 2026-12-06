import { formatIsoDay } from '@mungini/utils';
import type { AssistantPurchase } from '@/types/assistantCredits/assistantCredits';
import type { CreditMovement } from '@/types/assistantCredits/payments';

const BOM = '﻿';
const quote = (value: string): string => `"${value.replace(/"/g, '""')}"`;
const line = (values: string[]): string => `${values.map(quote).join(',')}\r\n`;

export const paymentsCsvFilename = (kind: string): string => `mungini-admin-credit-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;

export const buildPurchasesCsv = (rows: AssistantPurchase[], headers: string[], provider: (code: string) => string, status: (code: string) => string): string =>
  `${BOM}${line(headers)}${rows.map((row) => line([
    row.recordNumber, row.ownerName, provider(row.provider), row.phone, String(row.credits), String(row.currency === 'CDF' ? row.chargedAmount : row.chargedAmount / 100), row.currency, status(row.status), row.paymentRef ?? '', formatIsoDay(row.createdAt.slice(0, 10)),
  ])).join('')}`;

export const buildMovementsCsv = (rows: CreditMovement[], headers: string[], kind: (code: string) => string): string =>
  `${BOM}${line(headers)}${rows.map((row) => line([
    row.recordNumber, row.ownerName, kind(row.kind), row.credits === null ? '' : String(row.credits), String(row.amountCdf), row.note ?? '', formatIsoDay(row.createdAt.slice(0, 10)),
  ])).join('')}`;
