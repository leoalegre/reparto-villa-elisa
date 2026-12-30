import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "./components/Toast";
import { ConfirmProvider } from "./components/ConfirmDialog";
import { PasswordPromptProvider } from "./components/PasswordPromptDialog";
import { WaitProvider } from "./components/WaitOverlay";
import App from "./App";
import "./index.css";
import { createAppQueryClient } from "./lib/queryClient";

const basename = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || "/";

const queryClient = createAppQueryClient();

const router = createBrowserRouter(
  [
    {
      path: "*",
      element: (
        <ToastProvider>
          <ConfirmProvider>
            <PasswordPromptProvider>
              <WaitProvider>
                <App />
              </WaitProvider>
            </PasswordPromptProvider>
          </ConfirmProvider>
        </ToastProvider>
      ),
    },
  ],
  {
    basename,
  },
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
