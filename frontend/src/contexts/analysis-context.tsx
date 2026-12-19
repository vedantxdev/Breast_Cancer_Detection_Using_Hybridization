import {
  fetchApiInfo,
  fetchHistory,
  fetchHistoryItem,
  fetchMetrics,
  fetchStats,
} from "@/api/client";
import type {
  ApiInfo,
  DashboardStats,
  EvaluationReport,
  HistorySummary,
  PredictionResponse,
} from "@/api/types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface AnalysisContextValue {
  currentResult: PredictionResponse | null;
  setCurrentResult: (result: PredictionResponse | null) => void;
  loadAnalysisById: (id: string) => Promise<PredictionResponse | null>;
  stats: DashboardStats | null;
  history: HistorySummary[];
  metrics: EvaluationReport | null;
  apiInfo: ApiInfo | null;
  backendOnline: boolean;
  loadingData: boolean;
  refreshAll: () => Promise<void>;
}

const AnalysisContext = createContext<AnalysisContextValue | undefined>(
  undefined,
);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [currentResult, setCurrentResult] = useState<PredictionResponse | null>(
    null,
  );
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<HistorySummary[]>([]);
  const [metrics, setMetrics] = useState<EvaluationReport | null>(null);
  const [apiInfo, setApiInfo] = useState<ApiInfo | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const refreshAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [infoRes, statsRes, historyRes] = await Promise.all([
        fetchApiInfo(),
        fetchStats(),
        fetchHistory(500),
      ]);
      setApiInfo(infoRes);
      setStats(statsRes);
      setHistory(historyRes);
      setBackendOnline(true);

      // Load evaluation metrics independently (may be 404 if evaluate.py hasn't run)
      try {
        const metricsRes = await fetchMetrics();
        setMetrics(metricsRes);
      } catch {
        setMetrics(null);
      }

      // If no currentResult is selected yet, hydrate the latest completed analysis
      setCurrentResult((prev) => {
        if (prev) return prev;
        const latestDone = historyRes.find((h) => h.status === "completed");
        if (latestDone) {
          void fetchHistoryItem(latestDone.id)
            .then((detail) => {
              if (detail.result) setCurrentResult(detail.result);
            })
            .catch(() => {});
        }
        return prev;
      });
    } catch {
      setBackendOnline(false);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const loadAnalysisById = useCallback(async (id: string) => {
    const detail = await fetchHistoryItem(id);
    if (detail.result) {
      setCurrentResult(detail.result);
      return detail.result;
    }
    return null;
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        currentResult,
        setCurrentResult,
        loadAnalysisById,
        stats,
        history,
        metrics,
        apiInfo,
        backendOnline,
        loadingData,
        refreshAll,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) {
    throw new Error("useAnalysis must be used within an AnalysisProvider");
  }
  return ctx;
}
