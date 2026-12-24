import { AppLayout } from "@/components/layout/AppLayout";
import DashboardPage from "@/pages/DashboardPage";
import ExplainabilityPage from "@/pages/ExplainabilityPage";
import HistoryPage from "@/pages/HistoryPage";
import ModelComparisonPage from "@/pages/ModelComparisonPage";
import NewAnalysisPage from "@/pages/NewAnalysisPage";
import PerformanceAnalyticsPage from "@/pages/PerformanceAnalyticsPage";
import ResultsPage from "@/pages/ResultsPage";
import SettingsPage from "@/pages/SettingsPage";
import { Navigate, Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="/new-analysis" element={<NewAnalysisPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/model-comparison" element={<ModelComparisonPage />} />
        <Route path="/explainability" element={<ExplainabilityPage />} />
        <Route path="/performance" element={<PerformanceAnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        {/* Contextual Results routes (not permanent sidebar items) */}
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/results/:id" element={<ResultsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
