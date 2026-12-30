import { IcoLayoutDashboard, IcoSettings } from "./LayoutIcons";
import type { User } from "../api/types";
import type { NavGroupDef } from "./LayoutConstants";
export const resources = {
  usuarios: "Usuarios",
  roles: "Roles",
  modulos: "Módulos",
  funciones: "Permisos",
  vistas: "Vistas",
};
export type Resource = keyof typeof resources;
export function getVisibleMenuGroups(user: User | null): NavGroupDef[] {
  const items = (Object.keys(resources) as Resource[])
    .filter((k) => user?.codigosPermiso.includes(k + ".leer"))
    .map((k) => ({ to: "/sistema/" + k, label: resources[k] }));
  return [
    {
      label: user?.codigosPermiso.includes("repartos.leer")
        ? "Repartos"
        : "Inicio",
      icon: <IcoLayoutDashboard />,
      items: user?.codigosPermiso.includes("repartos.leer")
        ? [
            { label: "Historial", to: "/repartos", end: true },
            ...(user.codigosPermiso.includes("repartos.crear")
              ? [{ label: "Nuevo reparto", to: "/repartos/nuevo" }]
              : []),
          ]
        : [{ label: "Inicio", to: "/", end: true }],
    },
    ...(items.length
      ? [{ label: "Sistema", icon: <IcoSettings />, items }]
      : []),
  ];
}
