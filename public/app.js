(() => {
  const SALIDA = {
    direccion: "José Manuel Estrada 1306",
    nombre: "Correo",
    lat: -32.1631903,
    lon: -58.4023201,
  };
  const VILLA_ELISA = { lat: -32.166, lon: -58.4 };
  const PDF_ENDPOINT = "/api/pdf";

  const els = {
    direcciones: document.getElementById("direcciones"),
    buscar: document.getElementById("buscar"),
    ordenar: document.getElementById("ordenar"),
    lista: document.getElementById("lista"),
    listaVacia: document.getElementById("lista-vacia"),
    descargar: document.getElementById("descargar-pdf"),
    aviso: document.getElementById("aviso-pdf"),
    avisoTexto: document.getElementById("aviso-pdf-texto"),
    reintentar: document.getElementById("reintentar-pdf"),
    vista: document.getElementById("vista-previa"),
    frame: document.getElementById("pdf-frame"),
  };

  const state = {
    items: [],
    ordenListo: false,
    geometria: [],
    pdfUrl: null,
    ocupado: false,
  };

  const map = L.map("mapa").setView([VILLA_ELISA.lat, VILLA_ELISA.lon], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "",
  }).addTo(map);

  const capas = L.layerGroup().addTo(map);
  dibujarMapa();

  els.buscar.addEventListener("click", buscarDirecciones);
  els.ordenar.addEventListener("click", ordenarRecorrido);
  els.descargar.addEventListener("click", () => descargarPdf());
  els.reintentar.addEventListener("click", () => descargarPdf());

  function parseLineas(texto) {
    return texto
      .split(/\n+/)
      .map((linea) => linea.trim())
      .filter(Boolean)
      .map((linea) => {
        const [direccion, nombre = "", pieza = ""] = linea.split("|").map((parte) => parte.trim());
        return { direccion, nombre, pieza };
      });
  }

  async function buscarDirecciones() {
    const lineas = parseLineas(els.direcciones.value);
    if (!lineas.length) {
      mostrarAviso("Cargá al menos una dirección.");
      return;
    }

    setOcupado(true, "Buscando direcciones…");
    ocultarAviso();
    state.items = [];
    state.ordenListo = false;
    state.geometria = [];

    for (const linea of lineas) {
      const item = {
        id: crypto.randomUUID(),
        direccion: linea.direccion,
        nombre: linea.nombre,
        pieza: linea.pieza,
        consulta: linea.direccion,
        encontrada: "",
        lat: null,
        lon: null,
        confirmada: false,
        numero: null,
        error: "",
      };
      try {
        const hallazgo = await geocodificar(linea.direccion);
        if (hallazgo) {
          item.encontrada = hallazgo.display_name;
          item.lat = Number(hallazgo.lat);
          item.lon = Number(hallazgo.lon);
        } else {
          item.error = "No se encontró el punto. Corregí la dirección y volvé a buscar.";
        }
      } catch (error) {
        item.error = "No se pudo buscar esta dirección.";
      }
      state.items.push(item);
      await esperar(1100);
    }

    setOcupado(false);
    renderLista();
    dibujarMapa();
  }

  async function geocodificar(direccion) {
    const consulta = `${direccion}, Villa Elisa, Entre Ríos, Argentina`;
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", consulta);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("countrycodes", "ar");
    const respuesta = await fetch(url, { headers: { Accept: "application/json" } });
    if (!respuesta.ok) throw new Error("geocode");
    const datos = await respuesta.json();
    return datos[0] || null;
  }

  function renderLista() {
    els.lista.innerHTML = "";
    els.listaVacia.hidden = state.items.length > 0;

    for (const item of state.items) {
      const li = document.createElement("li");
      li.className = `item${item.confirmada ? " confirmada" : ""}`;
      const titulo = item.numero
        ? `<span class="numero">${item.numero}</span>${escapeHtml(item.direccion)}`
        : escapeHtml(item.direccion);
      li.innerHTML = `
        <h3>${titulo}</h3>
        <p class="meta">${escapeHtml(item.error || item.encontrada || "Sin punto todavía")}</p>
        <div class="campos">
          <input type="text" data-campo="nombre" placeholder="Nombre" value="${escapeAttr(item.nombre)}" />
          <input type="text" data-campo="pieza" placeholder="Pieza" value="${escapeAttr(item.pieza)}" />
        </div>
        <div class="item-acciones">
          <button type="button" class="secundario" data-accion="confirmar" ${
            item.lat == null || item.confirmada ? "disabled" : ""
          }>${item.confirmada ? "Confirmada" : "Confirmar punto"}</button>
        </div>
      `;

      li.querySelectorAll("input").forEach((input) => {
        input.addEventListener("input", () => {
          item[input.dataset.campo] = input.value.trim();
        });
      });
      li.querySelector("[data-accion=confirmar]").addEventListener("click", () => {
        item.confirmada = true;
        state.ordenListo = false;
        item.numero = null;
        renderLista();
        actualizarBotones();
        dibujarMapa();
      });
      els.lista.appendChild(li);
    }

    actualizarBotones();
  }

  function confirmadas() {
    return state.items.filter((item) => item.confirmada && item.lat != null && item.lon != null);
  }

  function actualizarBotones() {
    const hayConfirmadas = confirmadas().length > 0;
    els.ordenar.disabled = state.ocupado || !hayConfirmadas;
    els.descargar.disabled = state.ocupado || !state.ordenListo || !hayConfirmadas;
    els.buscar.disabled = state.ocupado;
  }

  async function ordenarRecorrido() {
    const paradas = confirmadas();
    if (!paradas.length) return;

    setOcupado(true, "Ordenando por tiempo en auto…");
    ocultarAviso();
    try {
      const orden = await ordenarPorTiempo(paradas);
      state.items.forEach((item) => {
        item.numero = null;
      });
      orden.forEach((item, indice) => {
        item.numero = indice + 1;
      });
      state.geometria = await geometriaRecorrido(orden);
      state.ordenListo = true;
    } catch (error) {
      state.ordenListo = false;
      mostrarAviso("No se pudo ordenar el recorrido. Probá de nuevo.");
    }
    setOcupado(false);
    renderLista();
    dibujarMapa();
  }

  async function ordenarPorTiempo(paradas) {
    const puntos = [SALIDA, ...paradas];
    const coords = puntos.map((punto) => `${punto.lon},${punto.lat}`).join(";");
    const url = `https://router.project-osrm.org/table/v1/driving/${coords}?annotations=duration`;
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error("osrm");
    const datos = await respuesta.json();
    const duraciones = datos.durations;
    if (!duraciones) throw new Error("osrm");

    const pendientes = paradas.map((_, indice) => indice + 1);
    const ordenIdx = [];
    let actual = 0;
    while (pendientes.length) {
      let mejor = 0;
      for (let i = 1; i < pendientes.length; i += 1) {
        const candidato = duraciones[actual][pendientes[i]];
        const actualMejor = duraciones[actual][pendientes[mejor]];
        if (candidato < actualMejor) mejor = i;
      }
      actual = pendientes.splice(mejor, 1)[0];
      ordenIdx.push(actual - 1);
    }
    return ordenIdx.map((indice) => paradas[indice]);
  }

  async function geometriaRecorrido(orden) {
    const puntos = [SALIDA, ...orden];
    const coords = puntos.map((punto) => `${punto.lon},${punto.lat}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      return puntos.map((punto) => [punto.lat, punto.lon]);
    }
    const datos = await respuesta.json();
    const linea = datos.routes?.[0]?.geometry?.coordinates;
    if (!linea) return puntos.map((punto) => [punto.lat, punto.lon]);
    return linea.map(([lon, lat]) => [lat, lon]);
  }

  function dibujarMapa() {
    capas.clearLayers();
    L.circleMarker([SALIDA.lat, SALIDA.lon], {
      radius: 9,
      color: "#1c2430",
      fillColor: "#f2c14e",
      fillOpacity: 1,
      weight: 2,
    })
      .bindTooltip("Salida · correo", { permanent: false })
      .addTo(capas);

    for (const item of state.items) {
      if (item.lat == null) continue;
      const color = item.confirmada ? "#0f6b4c" : "#8a8175";
      const marker = L.circleMarker([item.lat, item.lon], {
        radius: item.numero ? 10 : 7,
        color,
        fillColor: color,
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(capas);
      const etiqueta = item.numero ? `${item.numero}. ${item.direccion}` : item.direccion;
      marker.bindTooltip(etiqueta);
    }

    if (state.geometria.length) {
      L.polyline(state.geometria, { color: "#0f6b4c", weight: 4, opacity: 0.85 }).addTo(capas);
    }

    const visibles = [
      [SALIDA.lat, SALIDA.lon],
      ...state.items.filter((item) => item.lat != null).map((item) => [item.lat, item.lon]),
    ];
    if (visibles.length > 1) {
      map.fitBounds(visibles, { padding: [36, 36] });
    }
  }

  function paradasParaPdf() {
    return confirmadas()
      .filter((item) => item.numero != null)
      .sort((a, b) => a.numero - b.numero)
      .map((item) => ({
        numero: item.numero,
        direccion: item.direccion,
        nombre: item.nombre,
        pieza: item.pieza,
        lat: item.lat,
        lon: item.lon,
      }));
  }

  async function descargarPdf() {
    const paradas = paradasParaPdf();
    if (!paradas.length) {
      mostrarAviso("Confirmá y ordená al menos una dirección antes de descargar el PDF.");
      return;
    }

    setOcupado(true, "Armando el PDF…");
    ocultarAviso();

    try {
      const respuesta = await fetch(PDF_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/pdf, application/json",
        },
        body: JSON.stringify({
          fecha: fechaDeHoy(),
          salida: SALIDA,
          paradas,
          recorrido: state.geometria,
        }),
      });

      if (!respuesta.ok) {
        const fallo = await leerFallo(respuesta);
        if (esFalloDeTesela(respuesta.status, fallo)) {
          mostrarAviso(
            "No se pudo bajar una parte del mapa, así que el PDF no se generó. Podés reintentar.",
            true
          );
        } else {
          mostrarAviso(fallo.mensaje || "No se pudo generar el PDF. Podés reintentar.", true);
        }
        return;
      }

      const blob = await respuesta.blob();
      if (state.pdfUrl) URL.revokeObjectURL(state.pdfUrl);
      state.pdfUrl = URL.createObjectURL(blob);
      els.frame.src = state.pdfUrl;
      els.vista.hidden = false;

      const enlace = document.createElement("a");
      enlace.href = state.pdfUrl;
      enlace.download = `recorrido-villa-elisa-${fechaArchivo()}.pdf`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
    } catch (error) {
      mostrarAviso("No se pudo pedir el PDF al servidor. Podés reintentar.", true);
    } finally {
      setOcupado(false);
    }
  }

  async function leerFallo(respuesta) {
    const tipo = respuesta.headers.get("content-type") || "";
    if (tipo.includes("application/json")) {
      try {
        const datos = await respuesta.json();
        return {
          codigo: String(datos.error || datos.code || datos.codigo || ""),
          mensaje: datos.message || datos.mensaje || datos.error || "",
        };
      } catch (error) {
        return { codigo: "", mensaje: "" };
      }
    }
    const texto = await respuesta.text();
    return { codigo: "", mensaje: texto };
  }

  function esFalloDeTesela(status, fallo) {
    const texto = `${fallo.codigo} ${fallo.mensaje}`.toLowerCase();
    return (
      texto.includes("tile") ||
      texto.includes("tesela") ||
      texto.includes("tile_download_failed") ||
      (status === 502 && texto.includes("mapa"))
    );
  }

  function mostrarAviso(texto, reintentar = false) {
    els.aviso.hidden = false;
    els.avisoTexto.textContent = texto;
    els.reintentar.hidden = !reintentar;
  }

  function ocultarAviso() {
    els.aviso.hidden = true;
    els.avisoTexto.textContent = "";
  }

  function setOcupado(ocupado) {
    state.ocupado = ocupado;
    els.descargar.textContent = "Descargar PDF";
    actualizarBotones();
  }

  function fechaDeHoy() {
    return new Intl.DateTimeFormat("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date());
  }

  function fechaArchivo() {
    return new Date().toISOString().slice(0, 10);
  }

  function esperar(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function escapeHtml(valor) {
    return String(valor)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function escapeAttr(valor) {
    return escapeHtml(valor).replaceAll('"', "&quot;");
  }
})();
