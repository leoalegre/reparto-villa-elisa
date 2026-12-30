import { Link, useLocation } from "react-router-dom";
import { resources, type Resource } from "./LayoutMenu";
export function Breadcrumbs() {
  const [, area, kind, id] = useLocation().pathname.split("/");
  if (area === "repartos")
    return (
      <nav aria-label="Ruta">
        <Link to="/repartos">Repartos</Link> /{" "}
        {kind
          ? kind === "nuevo"
            ? "Nuevo reparto"
            : "Reparto " + kind
          : "Historial"}
      </nav>
    );
  return (
    <nav aria-label="Ruta">
      <Link to="/">Inicio</Link> /{" "}
      <Link to={"/sistema/" + kind}>{resources[kind as Resource]}</Link>
      {id && (id === "nuevo" ? " / Nuevo" : " / Editar")}
    </nav>
  );
}
