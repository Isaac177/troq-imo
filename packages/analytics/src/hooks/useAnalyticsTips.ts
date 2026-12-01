import type { AnalyticsFormat } from './useAnalyticsFormat';
import type { AnalyticsTip, TipItem } from '../types/analytics';

const PERCENT_TIPS = ['LOW_CLICK_RATE', 'STRONG_CLICK_RATE', 'HIGH_BOUNCE', 'GOOD_CONVERSION', 'MOBILE_HEAVY', 'GROWTH', 'DECLINE', 'RETURNING'];

export const useAnalyticsTips = (tips: AnalyticsTip[], format: AnalyticsFormat): TipItem[] =>
  tips.map((tip) => ({
    code: tip.code,
    tone: tip.tone,
    text: format.translate(`tips.${tip.code}`, { value: format.number(tip.value, PERCENT_TIPS.includes(tip.code) && tip.value < 10 ? 1 : 0) }),
  }));
