import { createRoot } from "react-dom/client";
import {
  Link,
  Outlet,
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfirmProvider } from "../client/src/components/ConfirmDialog";
import "../client/src/index.css";
import "../client/src/styles/admin.css";
import Form from "./formulario-complejo/Form";
import List from "./historial/List";
import Simple from "./abm-simple/Simple";
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main style={{ padding: "4vw", maxWidth: 1250, margin: "auto" }}>
        <nav className="wb-row">
          <Link to="/">Historial</Link>
          <Link to="/simple">ABM simple</Link>
        </nav>
        <Outlet />
      </main>
    ),
    children: [
      { index: true, element: <List /> },
      { path: "simple", element: <Simple /> },
      { path: "documento/:id", element: <Form /> },
    ],
  },
]);
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <ConfirmProvider>
      <RouterProvider router={router} />
    </ConfirmProvider>
  </QueryClientProvider>,
);
