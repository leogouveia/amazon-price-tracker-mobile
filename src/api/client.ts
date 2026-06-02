const API_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN;

export async function apiFetch<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    if (!API_URL) {
        throw new Error("EXPO_PUBLIC_API_URL não configurada");
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "x-api-token": API_TOKEN ?? "",
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(data?.error ?? "Erro na API");
    }

    return data as T;
}