import type { GraphPoint } from 'react-native-graph';

export type ChartRange = {
  x: { min: Date; max: Date };
  y: { min: number; max: number };
};

export function getChartRange(points: GraphPoint[]): ChartRange {
  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const spread = maxVal - minVal;
  const pad = spread === 0 ? Math.max(minVal * 0.08, 1) : spread * 0.12;

  return {
    x: {
      min: points[0].date,
      max: points[points.length - 1].date,
    },
    y: {
      min: minVal - pad,
      max: maxVal + pad,
    },
  };
}

/** Ticks do eixo Y, do maior para o menor. */
export function getYAxisTicks(min: number, max: number, count = 4): number[] {
  if (count < 2) return [max, min];

  const ticks: number[] = [];
  for (let i = 0; i < count; i++) {
    ticks.push(min + ((max - min) * i) / (count - 1));
  }

  return ticks.reverse();
}
