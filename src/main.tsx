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
