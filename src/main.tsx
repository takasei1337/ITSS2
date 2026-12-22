import { createRoot } from "react-dom/client";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { language, subscribeLanguage } from "./i18n";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import { AppProvider } from "./store/AppContext";
import "./styles.css";

function Root() {
  const locale = useSyncExternalStore(subscribeLanguage, () => language);
  useLayoutEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return (
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(<Root />);
