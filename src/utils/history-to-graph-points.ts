import type { GraphPoint } from 'react-native-graph';

import type { PriceHistoryEntry } from '@/types/price-history';
import { parseApiDate } from '@/utils/parse-api-date';

export function historyToGraphPoints(history: PriceHistoryEntry[]): GraphPoint[] {
  const points = history.map((entry) => ({
    value: entry.price,
    date: parseApiDate(entry.checked_at),
  }));

  if (points.length === 1) {
    const only = points[0];
    const dayMs = 24 * 60 * 60 * 1000;
    return [
      { value: only.value, date: new Date(only.date.getTime() - dayMs) },
      only,
      { value: only.value, date: new Date(only.date.getTime() + dayMs) },
    ];
  }

  return points;
}
