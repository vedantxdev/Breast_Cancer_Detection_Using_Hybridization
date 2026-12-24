import { TooltipProvider } from "@/components/ui/tooltip";
import {
  AnalysisProvider,
  PreferencesProvider,
  ThemeProvider,
  ToastProvider,
} from "@/contexts";
import { I18nProvider } from "@/i18n";
import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <HelmetProvider>
          <I18nProvider>
            <MotionConfig reducedMotion="user">
              <PreferencesProvider>
                <ToastProvider>
                  <AnalysisProvider>
                    <TooltipProvider>
                      <App />
                    </TooltipProvider>
                  </AnalysisProvider>
                </ToastProvider>
              </PreferencesProvider>
            </MotionConfig>
          </I18nProvider>
        </HelmetProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
