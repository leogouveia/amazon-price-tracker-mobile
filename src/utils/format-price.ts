export function formatPrice(price: number | null | undefined) {
  if (price === null || price === undefined || price === 0) return "—";

  return price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Versão compacta para rótulos do eixo Y. */
export function formatPriceAxis(price: number) {
  return price.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}
