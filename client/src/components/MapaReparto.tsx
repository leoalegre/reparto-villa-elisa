import {Maximize,Crosshair} from "lucide-react";
import { useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Plano, Punto, Parada } from "../api/repartos";
import s from "../pages/Repartos.module.css";

const ll = ([x, y]: Punto): L.LatLngTuple => [y, x];
const main = /^(primary|trunk|secondary|tertiary)$/;
function base(node: HTMLDivElement, data: Plano) {
  const map = L.map(node, {
    minZoom: 12,
    maxZoom: 20,
    trackResize: false, // ResizeObserver cubre tanto la ventana como el panel.
    zoomControl: false,
    preferCanvas: true,
    attributionControl: false,
  });
  L.control
    .zoom({
      position: "bottomright",
      zoomInTitle: "Acercar",
      zoomOutTitle: "Alejar",
    })
    .addTo(map);
  const bounds = L.latLngBounds(data.limite.map(ll));
  const reset = () => node.clientWidth>0 ? map.fitBounds(bounds,{padding:[14,14],animate:false}):map.setView(bounds.getCenter(),13,{animate:false});
  let needsInitialFit = !node.clientWidth;
  reset();
  map.setMaxBounds(bounds.pad(0.5));
  L.polygon(data.limite.map(ll), {
    color: "#6488a9",
    weight: 1,
    dashArray: "5 5",
    fillOpacity: 1,
    fillColor: "#dbe5eb",
    interactive: false,
  }).addTo(map);
  const roads = data.vias.filter((v) => v.tipo !== "verde");
  for (const v of data.vias.filter((v) => v.tipo === "verde"))
    L.polygon(v.puntos.map(ll), {
      stroke: false,
      fillOpacity: 1,
      fillColor: "#a6d9bd",
      interactive: false,
    }).addTo(map);
  for (const v of roads)
    L.polyline(v.puntos.map(ll), {
      color:
        v.tipo === "agua" ? "#8fc6ed" : main.test(v.tipo) ? "#ffdf8e" : "white",
      weight: main.test(v.tipo) ? 6 : v.nombre ? 3 : 1.5,
      interactive: false,
    }).addTo(map);
  const labels = L.layerGroup().addTo(map);
  function render() {
    labels.clearLayers();
    const used: { p: L.Point; nombre: string }[] = [];
    for (const v of roads) {
      if (!v.nombre || (!main.test(v.tipo) && map.getZoom() < 15)) continue;
      const points = v.puntos.map((coord) =>
        map.latLngToContainerPoint(ll(coord)),
      );
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        let j = i + 1;
        const width = v.nombre.length * 6 + 18;
        while (j < points.length - 1 && points[j].distanceTo(a) < width) j++;
        const b = points[j],
          p = a.add(b).divideBy(2);
        if (
          b.distanceTo(a) < width ||
          !map.getBounds().contains(map.containerPointToLatLng(p)) ||
          used.some(
            (t) =>
              t.p.distanceTo(p) <
              (t.nombre === v.nombre ? 310 : Math.min(width * 0.65, 94)),
          )
        )
          continue;
        const span = document.createElement("span");
        span.textContent = v.nombre;
        const angle =
          (((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 450) % 180) -
          90;
        span.style.transform = "translate(-50%,-50%) rotate(" + angle + "deg)";
        L.marker(map.containerPointToLatLng(p), {
          interactive: false,
          keyboard: false,
          pane: "overlayPane",
          icon: L.divIcon({
            className: s.street,
            html: span,
            iconSize: [0, 0],
          }),
        }).addTo(labels);
        used.push({ p, nombre: v.nombre });
        i = j - 1;
      }
    }
  }
  map.on("moveend", render);
  render();
  const pins = L.layerGroup().addTo(map);
  const observer = new ResizeObserver(() => {
    if (!node.clientWidth) return;
    // Durante la transición de la barra, conservar el centro y el zoom elegidos.
    map.invalidateSize({ animate: false, debounceMoveend: true });
    if (needsInitialFit) {
      needsInitialFit = false;
      if (map.getZoom() <= 14) reset();
    }
  });
  observer.observe(node);
  return {
    map,
    pins,
    reset,
    destroy: () => {
      observer.disconnect();
      map.off("moveend", render);
      map.remove();
    },
  };
}
type Props = {
  data: Plano;
  paradas: Parada[];
  selected: number;
  line: Punto[] | null;
  editing: boolean;
  choose: (i: number) => void;
  move: (p: Punto) => void;
};
export function MapaReparto({
  data,
  paradas,
  selected,
  line,
  editing,
  choose,
  move,
}: Props) {
  const node = useRef<HTMLDivElement>(null),
    layers = useRef<ReturnType<typeof base>>();
  useEffect(() => {
    const view = base(node.current!, data);
    layers.current = view;
    return view.destroy;
  }, [data]);
  useEffect(() => {
    const view = layers.current!;
    view.pins.clearLayers();
    if (line)
      L.polyline(line.map(ll), {
        color: "#185dc6",
        opacity: 0.92,
        weight: 5,
        interactive: false,
      }).addTo(view.pins);
    function marker(
      p: Punto,
      label: string,
      name: string,
      style: string,
      i = -1,
    ) {
      const draggable = editing && selected === i && i >= 0;
      const pin = L.marker(ll(p), {
        title: name,
        alt: name,
        draggable,
        zIndexOffset: i === selected && i >= 0 ? 1500 : 0,
        icon: L.divIcon({
          className: s.pin + " " + style,
          html: label,
          iconSize: [29, 29],
        }),
      }).addTo(view.pins);
      if (i < 0) return;
      pin.on("click", () => choose(i));
      pin.on("dragend", () => {
        const loc = pin.getLatLng();
        move([loc.lng, loc.lat]);
      });
    }
    marker(data.origen, "S", "Correo · " + data.salida, s.origin);
    paradas.forEach((p, i) => {
      if (p.punto)
        marker(
          p.punto,
          String(p.orden ?? i + 1),
          p.pedidos[0].direccion,
          (p.ubicacion === "CONFIRMADA" ? s.ok : s.review) +
            (selected === i ? " " + s.selectedPin : ""),
          i,
        );
    });
    const put = (e: L.LeafletMouseEvent) => move([e.latlng.lng, e.latlng.lat]);
    if (editing) view.map.on("click", put);
    return () => {
      view.map.off("click", put);
    };
  }, [paradas, selected, editing, data, choose, move, line]);
  const point = paradas[selected]?.punto;
  useEffect(() => {
    const v = layers.current!;
    // Esperar el primer dibujo del canvas y el ancho real del panel antes de centrar.
    const frame = requestAnimationFrame(() => {
      if (node.current?.clientWidth) v.map.invalidateSize({ animate: false });
      if (point) {
        v.map.setView(ll(point), Math.max(17, v.map.getZoom()), {
          animate: false,
        });
      } else if (selected < 0 || editing) v.reset();
    });
    return () => cancelAnimationFrame(frame);
  }, [data, selected, point, editing]);
  return (
    <div className={s.mapArea}>
      <div ref={node} className={s.map} aria-label="Plano de Villa Elisa" />
      <button
        type="button"
        className={s.fit}
        onClick={() => layers.current?.reset()}
      >
        <Maximize size={15}/> Toda la ciudad
      </button>
      <span className={s.north}>
        ▲<br />N
      </span>
      {editing && (
        <button
          className={s.center}
          onClick={() => {
            const c = layers.current!.map.getCenter();
            move([c.lng, c.lat]);
          }}
        >
          <Crosshair size={15}/> Usar centro del mapa
        </button>
      )}
      <div className={s.credit}>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap contributors
        </a>{" "}
        · Municipalidad de Villa Elisa
      </div>
    </div>
  );
}
