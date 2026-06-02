import { listProducts } from '@/api/products';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Product } from '@/types/product';
import { formatPrice } from '@/utils/format-price';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchProducts() {
    try {
      setLoading(true);
      setError(null);

      const data = await listProducts();

      setProducts(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <AnimatedSplashOverlay />
        <ActivityIndicator color="#a7f3d0" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <AnimatedSplashOverlay />
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <AnimatedSplashOverlay />
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Amazon Price Tracker</Text>
          <Text style={styles.subtitle}>Produtos monitorados</Text>
        </View>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/new-product')}>
          <Text style={styles.addButtonText}>+ Novo</Text>
        </Pressable>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() =>
              router.push({
                pathname: '/product/[asin]',
                params: { asin: item.asin },
              })
            }>
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={styles.image} />
            ) : (
              <View style={styles.placeholder} />
            )}

            <View style={styles.info}>
              <Text style={styles.productTitle} numberOfLines={2}>
                {item.title ?? item.asin}
              </Text>

              <Text style={styles.asin}>{item.asin}</Text>

              <View style={styles.priceRow}>
                <Text style={styles.price}>
                  Atual: {formatPrice(item.last_price)}
                </Text>

                <Text style={styles.target}>
                  Alvo: {formatPrice(item.target_price)}
                </Text>
              </View>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#111827',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  title: {
    color: '#f9fafb',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: '#9ca3af',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#a7f3d0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 14,
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#1f2937',
  },
  cardPressed: {
    opacity: 0.85,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#374151',
  },
  placeholder: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#374151',
  },
  info: {
    flex: 1,
  },
  productTitle: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
  },
  asin: {
    color: '#9ca3af',
    marginTop: 4,
    fontSize: 12,
  },
  priceRow: {
    marginTop: 8,
    gap: 4,
  },
  price: {
    color: '#a7f3d0',
    fontWeight: '700',
  },
  target: {
    color: '#c4b5fd',
  },
  error: {
    color: '#fca5a5',
  },
});
