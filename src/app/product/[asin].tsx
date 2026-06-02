import { getProduct, getProductHistory } from '@/api/products';
import { PriceHistoryChart } from '@/components/price-history-chart';
import type { PriceHistoryEntry } from '@/types/price-history';
import type { Product } from '@/types/product';
import { formatPrice } from '@/utils/format-price';
import { formatApiDate } from '@/utils/parse-api-date';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductDetailScreen() {
  const { asin } = useLocalSearchParams<{ asin: string }>();
  const asinValue = typeof asin === 'string' ? asin : '';

  const [product, setProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<PriceHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!asinValue) {
      setError('Produto inválido');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [productData, historyData] = await Promise.all([
        getProduct(asinValue),
        getProductHistory(asinValue),
      ]);

      setProduct(productData);
      setHistory(historyData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar produto');
    } finally {
      setLoading(false);
    }
  }, [asinValue]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center} edges={['bottom']}>
        <ActivityIndicator color="#a7f3d0" />
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.center} edges={['bottom']}>
        <Text style={styles.error}>{error ?? 'Produto não encontrado'}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          {product.image_url ? (
            <Image source={{ uri: product.image_url }} style={styles.image} />
          ) : (
            <View style={styles.placeholder} />
          )}

          <View style={styles.heroInfo}>
            <Text style={styles.title}>{product.title ?? product.asin}</Text>
            <Text style={styles.asin}>{product.asin}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Preço atual" value={formatPrice(product.last_price)} accent />
          <StatCard label="Valor alvo" value={formatPrice(product.target_price)} />
          <StatCard label="Menor preço" value={formatPrice(product.lowest_price ?? null)} />
          <StatCard label="Preço anterior" value={formatPrice(product.previous_price ?? null)} />
        </View>

        {product.last_checked_at ? (
          <Text style={styles.checkedAt}>
            Última verificação: {formatApiDate(product.last_checked_at)}
          </Text>
        ) : null}

        <Text style={styles.sectionTitle}>Histórico de preços</Text>
        <PriceHistoryChart history={history} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    padding: 20,
  },
  scroll: {
    padding: 20,
    gap: 16,
  },
  hero: {
    flexDirection: 'row',
    gap: 14,
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#374151',
  },
  placeholder: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#374151',
  },
  heroInfo: {
    flex: 1,
    gap: 6,
  },
  title: {
    color: '#f9fafb',
    fontSize: 18,
    fontWeight: '700',
  },
  asin: {
    color: '#9ca3af',
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  statLabel: {
    color: '#9ca3af',
    fontSize: 12,
  },
  statValue: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
  },
  statValueAccent: {
    color: '#a7f3d0',
  },
  checkedAt: {
    color: '#6b7280',
    fontSize: 12,
  },
  sectionTitle: {
    color: '#f9fafb',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  error: {
    color: '#fca5a5',
    textAlign: 'center',
  },
});
