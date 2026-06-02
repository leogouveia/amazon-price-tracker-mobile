import type { PriceHistoryEntry } from '@/types/price-history';
import { getChartRange, getYAxisTicks } from '@/utils/chart-bounds';
import { formatPrice, formatPriceAxis } from '@/utils/format-price';
import { historyToGraphPoints } from '@/utils/history-to-graph-points';
import {
  formatApiDate,
  formatChartAxisDate,
  formatGraphPointDate,
  parseApiDate,
} from '@/utils/parse-api-date';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LineGraph, type GraphPoint } from 'react-native-graph';

type PriceHistoryChartProps = {
  history: PriceHistoryEntry[];
};

const CHART_COLOR = '#a7f3d0';
const GRADIENT_COLORS = ['#a7f3d033', '#a7f3d000'];
const Y_AXIS_WIDTH = 56;
const CHART_HEIGHT = 200;
const Y_TICK_COUNT = 4;

export function PriceHistoryChart({ history }: PriceHistoryChartProps) {
  if (history.length === 0) {
    return (
      <View style={emptyStyles.empty}>
        <Text style={emptyStyles.emptyText}>Ainda não há histórico de preços.</Text>
      </View>
    );
  }

  return <PriceHistoryChartContent history={history} />;
}

function PriceHistoryChartContent({ history }: PriceHistoryChartProps) {
  const points = useMemo(() => historyToGraphPoints(history), [history]);
  const range = useMemo(() => getChartRange(points), [points]);
  const yTicks = useMemo(
    () => getYAxisTicks(range.y.min, range.y.max, Y_TICK_COUNT),
    [range.y.min, range.y.max]
  );

  const minPoint = useMemo(
    () => points.reduce((a, b) => (a.value <= b.value ? a : b)),
    [points]
  );
  const maxPoint = useMemo(
    () => points.reduce((a, b) => (a.value >= b.value ? a : b)),
    [points]
  );

  const [selected, setSelected] = useState<GraphPoint | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const sortedHistory = useMemo(
    () =>
      [...history].sort(
        (a, b) => parseApiDate(b.checked_at).getTime() - parseApiDate(a.checked_at).getTime()
      ),
    [history]
  );

  const firstHistoryDate = parseApiDate(history[0].checked_at);
  const lastHistoryDate = parseApiDate(history[history.length - 1].checked_at);

  const displayPoint = selected ?? points[points.length - 1];
  const highlightedCheckedAt = useMemo(() => {
    if (!selected) {
      return history[history.length - 1]?.checked_at ?? null;
    }

    let closest = history[0];
    let closestDiff = Math.abs(
      parseApiDate(closest.checked_at).getTime() - selected.date.getTime()
    );

    for (const entry of history) {
      const diff = Math.abs(
        parseApiDate(entry.checked_at).getTime() - selected.date.getTime()
      );
      if (diff < closestDiff) {
        closest = entry;
        closestDiff = diff;
      }
    }

    return closest.checked_at;
  }, [history, selected]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.selectionCard}>
        <Text style={styles.selectionLabel}>
          {isScrubbing ? 'Selecionado' : 'Último preço'}
        </Text>
        <Text style={styles.selectedPrice}>{formatPrice(displayPoint.value)}</Text>
        <Text style={styles.selectedDate}>{formatGraphPointDate(displayPoint.date)}</Text>
      </View>

      <View style={styles.chartBlock}>
        <View style={styles.chartRow}>
          <View style={[styles.yAxis, { height: CHART_HEIGHT }]}>
            {yTicks.map((tick) => (
              <Text key={tick} style={styles.yAxisLabel} numberOfLines={1}>
                {formatPriceAxis(tick)}
              </Text>
            ))}
          </View>

          <View style={[styles.chartArea, { height: CHART_HEIGHT }]}>
            {yTicks.map((tick, index) => (
              <View
                key={tick}
                style={[
                  styles.gridLine,
                  { top: `${(index / (yTicks.length - 1)) * 100}%` },
                ]}
              />
            ))}

            <LineGraph
              style={styles.chart}
              points={points}
              range={range}
              animated
              color={CHART_COLOR}
              gradientFillColors={GRADIENT_COLORS}
              enablePanGesture
              panGestureDelay={0}
              enableIndicator={!isScrubbing}
              horizontalPadding={8}
              verticalPadding={12}
              onGestureStart={() => setIsScrubbing(true)}
              onPointSelected={setSelected}
              onGestureEnd={() => {
                setIsScrubbing(false);
                setSelected(null);
              }}
              TopAxisLabel={() => (
                <View style={styles.axisOverlayTop}>
                  <Text style={styles.axisOverlayText}>
                    Máx. {formatPrice(maxPoint.value)}
                  </Text>
                </View>
              )}
              BottomAxisLabel={() => (
                <View style={styles.axisOverlayBottom}>
                  <Text style={styles.axisOverlayText}>
                    Mín. {formatPrice(minPoint.value)}
                  </Text>
                </View>
              )}
            />
          </View>
        </View>

        <View style={styles.xAxis}>
          <Text style={styles.xAxisLabel}>{formatChartAxisDate(firstHistoryDate)}</Text>
          <Text style={styles.xAxisCenter}>Data</Text>
          <Text style={styles.xAxisLabel}>{formatChartAxisDate(lastHistoryDate)}</Text>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, styles.tableColDate]}>Data</Text>
          <Text style={[styles.tableHeaderCell, styles.tableColPrice]}>Preço</Text>
        </View>

        {sortedHistory.map((entry) => {
          const isHighlighted = entry.checked_at === highlightedCheckedAt;

          return (
            <View
              key={entry.checked_at}
              style={[styles.tableRow, isHighlighted && styles.tableRowHighlight]}>
              <Text style={[styles.tableCell, styles.tableColDate]}>
                {formatApiDate(entry.checked_at)}
              </Text>
              <Text style={[styles.tableCell, styles.tableColPrice, styles.tablePrice]}>
                {formatPrice(entry.price)}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.legendHint}>
        Arraste no gráfico para destacar um ponto na tabela
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  selectionCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  selectionLabel: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  selectedPrice: {
    color: '#a7f3d0',
    fontSize: 26,
    fontWeight: '700',
  },
  selectedDate: {
    color: '#d1d5db',
    fontSize: 14,
  },
  chartBlock: {
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 12,
    paddingBottom: 10,
    gap: 6,
  },
  chartRow: {
    flexDirection: 'row',
    gap: 6,
  },
  yAxis: {
    width: Y_AXIS_WIDTH,
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  yAxisLabel: {
    color: '#9ca3af',
    fontSize: 10,
    textAlign: 'right',
  },
  chartArea: {
    flex: 1,
    position: 'relative',
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#374151',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#374151',
    opacity: 0.6,
  },
  chart: {
    flex: 1,
  },
  axisOverlayTop: {
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  axisOverlayBottom: {
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  axisOverlayText: {
    color: '#d1d5db',
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: '#1f2937cc',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Y_AXIS_WIDTH + 6,
    paddingTop: 2,
  },
  xAxisLabel: {
    color: '#9ca3af',
    fontSize: 11,
  },
  xAxisCenter: {
    color: '#6b7280',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  table: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    backgroundColor: '#111827',
  },
  tableHeaderCell: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#374151',
  },
  tableRowHighlight: {
    backgroundColor: '#a7f3d015',
  },
  tableCell: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  tableColDate: {
    flex: 1.4,
  },
  tableColPrice: {
    flex: 1,
    textAlign: 'right',
  },
  tablePrice: {
    color: '#a7f3d0',
    fontWeight: '700',
  },
  legendHint: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'center',
  },
});

const emptyStyles = StyleSheet.create({
  empty: {
    height: 120,
    borderRadius: 16,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  emptyText: {
    color: '#9ca3af',
    textAlign: 'center',
  },
});
