import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/liquid-glass.css";
import "./index.css";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SiteConfigProvider } from "./context/SiteConfigContext";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <SiteConfigProvider>
        <App />
      </SiteConfigProvider>
    </BrowserRouter>
  </ErrorBoundary>
);
