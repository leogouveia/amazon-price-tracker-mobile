import { createProduct, previewProduct } from '@/api/products';
import type { ProductPreview } from '@/types/product-preview';
import { formatPrice } from '@/utils/format-price';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function parseTargetPrice(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/\./g, '').replace(',', '.');
  const parsed = Number(normalized);

  if (!Number.isFinite(parsed) || parsed <= 0) return null;

  return parsed;
}

export default function NewProductScreen() {
  const [url, setUrl] = useState('');
  const [targetPriceInput, setTargetPriceInput] = useState('');
  const [preview, setPreview] = useState<ProductPreview | null>(null);
  const [consulting, setConsulting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlTrimmed = url.trim();
  const canConsult = urlTrimmed.length > 0 && !consulting && !saving;

  async function handleConsult() {
    if (!canConsult) return;

    try {
      setConsulting(true);
      setError(null);
      setPreview(null);

      const targetPrice = parseTargetPrice(targetPriceInput);
      const result = await previewProduct({
        url: urlTrimmed,
        targetPrice,
      });

      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao consultar produto');
    } finally {
      setConsulting(false);
    }
  }

  function handleCancelPreview() {
    setPreview(null);
    setError(null);
  }

  async function handleSave() {
    if (!preview) return;

    try {
      setSaving(true);
      setError(null);

      await createProduct({
        url: preview.url,
        targetPrice: preview.targetPrice,
        title: preview.title,
        imageUrl: preview.imageUrl,
        currentPrice: preview.currentPrice,
      });

      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar produto');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>URL do produto (Amazon)</Text>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={(text) => {
              setUrl(text);
              if (preview) setPreview(null);
            }}
            placeholder="https://www.amazon.com.br/dp/..."
            placeholderTextColor="#6b7280"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!consulting && !saving}
          />

          <Text style={styles.label}>Valor alvo (opcional)</Text>
          <TextInput
            style={styles.input}
            value={targetPriceInput}
            onChangeText={(text) => {
              setTargetPriceInput(text);
              if (preview) setPreview(null);
            }}
            placeholder="Ex.: 99,90"
            placeholderTextColor="#6b7280"
            keyboardType="decimal-pad"
            editable={!consulting && !saving}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {!preview ? (
            <Pressable
              style={[styles.button, styles.primary, !canConsult && styles.buttonDisabled]}
              onPress={handleConsult}
              disabled={!canConsult}>
              {consulting ? (
                <ActivityIndicator color="#111827" />
              ) : (
                <Text style={styles.primaryText}>Consultar produto</Text>
              )}
            </Pressable>
          ) : null}

          {preview ? (
            <View style={styles.previewSection}>
              {preview.willReactivate ? (
                <Text style={styles.reactivate}>
                  Este produto será reativado no monitoramento.
                </Text>
              ) : null}

              <View style={styles.card}>
                {preview.imageUrl ? (
                  <Image source={{ uri: preview.imageUrl }} style={styles.image} />
                ) : (
                  <View style={styles.placeholder} />
                )}

                <View style={styles.info}>
                  <Text style={styles.productTitle} numberOfLines={3}>
                    {preview.title}
                  </Text>
                  <Text style={styles.asin}>{preview.asin}</Text>
                  <Text style={styles.price}>
                    Preço atual: {formatPrice(preview.currentPrice)}
                  </Text>
                  <Text style={styles.target}>
                    Valor alvo: {formatPrice(preview.targetPrice)}
                  </Text>
                </View>
              </View>

              <View style={styles.actions}>
                <Pressable
                  style={[styles.button, styles.secondary, saving && styles.buttonDisabled]}
                  onPress={handleCancelPreview}
                  disabled={saving}>
                  <Text style={styles.secondaryText}>Cancelar</Text>
                </Pressable>

                <Pressable
                  style={[styles.button, styles.primary, saving && styles.buttonDisabled]}
                  onPress={handleSave}
                  disabled={saving}>
                  {saving ? (
                    <ActivityIndicator color="#111827" />
                  ) : (
                    <Text style={styles.primaryText}>Salvar produto</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    gap: 8,
  },
  label: {
    color: '#d1d5db',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  input: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#f9fafb',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginTop: 12,
  },
  primary: {
    backgroundColor: '#a7f3d0',
  },
  secondary: {
    backgroundColor: '#374151',
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryText: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 16,
  },
  error: {
    color: '#fca5a5',
    marginTop: 8,
  },
  previewSection: {
    marginTop: 16,
    gap: 12,
  },
  reactivate: {
    color: '#fcd34d',
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#1f2937',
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
  info: {
    flex: 1,
    gap: 4,
  },
  productTitle: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
  },
  asin: {
    color: '#9ca3af',
    fontSize: 12,
  },
  price: {
    color: '#a7f3d0',
    fontWeight: '700',
    marginTop: 4,
  },
  target: {
    color: '#c4b5fd',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
});
