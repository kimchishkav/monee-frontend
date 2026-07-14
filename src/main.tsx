import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./app/store";
import { ToastProvider } from "./components/ui/Toast";
import { applyStoredThemeOnBoot } from "./hooks/useTheme";
import "./styles/variables.css";
import "./styles/global.css";
import App from "./App.tsx";

applyStoredThemeOnBoot();

// When a new service worker takes over (after a deploy), reload once so the
// open tab/installed PWA picks up the new build instead of showing stale data.
if ("serviceWorker" in navigator) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
