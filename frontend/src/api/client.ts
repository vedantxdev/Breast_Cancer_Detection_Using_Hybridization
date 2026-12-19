import type {
  ApiInfo,
  DashboardStats,
  EvaluationReport,
  HistoryDetail,
  HistorySummary,
  PredictionResponse,
} from "./types";

export const API_BASE_URL = (
  import.meta.env.DEV
    ? import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
    : ""
).replace(/\/+$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new Error(
      `Cannot reach BreastCare AI backend at ${API_BASE_URL}. Ensure the FastAPI server is running.`,
    );
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data?.detail) message = data.detail;
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function predictImage(file: File): Promise<PredictionResponse> {
  const formData = new FormData();
  formData.append("file", file);
  return request<PredictionResponse>("/api/predict", {
    method: "POST",
    body: formData,
  });
}

export function fetchHistory(limit = 500): Promise<HistorySummary[]> {
  return request<HistorySummary[]>(`/api/history?limit=${limit}`);
}

export function fetchHistoryItem(id: string): Promise<HistoryDetail> {
  return request<HistoryDetail>(`/api/history/${encodeURIComponent(id)}`);
}

export function deleteHistoryItem(id: string): Promise<{ deleted: string }> {
  return request<{ deleted: string }>(`/api/history/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function fetchStats(): Promise<DashboardStats> {
  return request<DashboardStats>("/api/stats");
}

export function fetchMetrics(): Promise<EvaluationReport> {
  return request<EvaluationReport>("/api/metrics");
}

export function fetchApiInfo(): Promise<ApiInfo> {
  return request<ApiInfo>("/api/info");
}
