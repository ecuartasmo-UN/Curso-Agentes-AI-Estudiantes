(() => {
  // src/comun.jsx
  var { useState, useEffect } = React;
  function miles(n) {
    const [entero, dec] = String(n).split(".");
    const conEspacios = entero.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return dec ? `${conEspacios}.${dec}` : conEspacios;
  }
  var contexto = null;
  var medidas = /* @__PURE__ */ new Map();
  function ancho(texto, px, peso = 600, familia = "Inter") {
    const clave = `${texto}|${px}|${peso}|${familia}`;
    if (medidas.has(clave)) return medidas.get(clave);
    if (!contexto) contexto = document.createElement("canvas").getContext("2d");
    contexto.font = `${peso} ${px}px "${familia}", system-ui, sans-serif`;
    const w = contexto.measureText(texto).width;
    medidas.set(clave, w);
    return w;
  }
  var versionFuentes = 0;
  var oyentes = /* @__PURE__ */ new Set();
  function cargarFuentes() {
    if (!document.fonts || !document.fonts.load) return;
    const pedidos = ['400 20px "Inter"', '600 20px "Inter"', '700 20px "Inter"', '500 20px "Space Grotesk"', '700 20px "Space Grotesk"'];
    Promise.all(pedidos.map((f) => document.fonts.load(f))).then(() => {
      medidas.clear();
      versionFuentes += 1;
      oyentes.forEach((f) => f(versionFuentes));
    }).catch(() => {
    });
  }
  function useFuentes() {
    const [, poner] = useState(versionFuentes);
    useEffect(() => {
      oyentes.add(poner);
      return () => oyentes.delete(poner);
    }, []);
  }
  var contadorIds = 0;
  function useIdSvg(prefijo) {
    const [id] = useState(() => {
      contadorIds += 1;
      return `${prefijo}-${contadorIds}`;
    });
    return id;
  }
  function Ilustrativo({ texto = "Ilustrativo", estilo }) {
    return /* @__PURE__ */ React.createElement("span", { className: "marca-ilustrativo", style: estilo }, texto);
  }
  function Pie({ textos, paso }) {
    const t = textos[Math.min(paso, textos.length - 1)];
    return /* @__PURE__ */ React.createElement("p", { className: "pie-programa", "aria-live": "polite" }, t);
  }
  function Particulas({ d, n = 3, c = "var(--t1)", dur = 1.8, r = 5, quieto, invertir = false }) {
    if (quieto || n <= 0) return null;
    const items = [];
    for (let k = 0; k < n; k++) {
      items.push(
        /* @__PURE__ */ React.createElement("circle", { key: k, r, fill: c, className: "particula" }, /* @__PURE__ */ React.createElement("animateMotion", { dur: `${dur}s`, repeatCount: "indefinite", begin: `${k * dur / n}s`, path: d, keyPoints: invertir ? "1;0" : "0;1", keyTimes: "0;1", calcMode: "linear" }))
      );
    }
    return /* @__PURE__ */ React.createElement("g", null, items);
  }
  var ver = (si, extra = "") => `aparece-p ${si ? "visto" : ""} ${extra}`;

  // src/grafo.jsx
  var nodo = (x, y, w, h, forma = "rect") => ({ x, y, w, h, forma });
  function puntoBorde(n, hacia) {
    const dx = hacia.x - n.x;
    const dy = hacia.y - n.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const a = n.w / 2;
    const b = n.h / 2;
    if (n.forma === "rombo") {
      const t2 = 1 / (Math.abs(ux) / a + Math.abs(uy) / b);
      return { x: n.x + ux * t2, y: n.y + uy * t2 };
    }
    if (n.forma === "circulo") {
      return { x: n.x + ux * a, y: n.y + uy * a };
    }
    const tx = Math.abs(ux) > 1e-9 ? a / Math.abs(ux) : Infinity;
    const ty = Math.abs(uy) > 1e-9 ? b / Math.abs(uy) : Infinity;
    let t = Math.min(tx, ty);
    if (n.forma === "pildora") {
      const recto = a - b;
      const px = ux * t;
      if (Math.abs(px) > recto) {
        const cx = Math.sign(ux) * recto;
        const B = -2 * ux * cx;
        const C = cx * cx - b * b;
        const disc = Math.max(0, B * B - 4 * C);
        t = (-B + Math.sqrt(disc)) / 2;
      }
    }
    return { x: n.x + ux * t, y: n.y + uy * t };
  }
  function pxQueCabe(texto, px, anchoMax, peso = 600, familia = "Inter") {
    const w = ancho(texto, px, peso, familia);
    return w > anchoMax ? Math.floor(px * anchoMax / w) : px;
  }
  function Nodo({ n, titulo, sub, clase = "", px = 21, pxSub = 15, estilo, familia = "Space Grotesk", pesoTitulo = 700 }) {
    const lineas = Array.isArray(titulo) ? titulo : [titulo];
    const margen = n.forma === "rombo" ? n.w * 0.26 : n.forma === "pildora" ? n.h * 0.45 : 16;
    const util = n.w - 2 * margen;
    const pxT = Math.min(...lineas.map((l) => pxQueCabe(l, px, util, pesoTitulo, familia)));
    const subLineas = sub ? Array.isArray(sub) ? sub : [sub] : [];
    const pxS = subLineas.length ? Math.min(...subLineas.map((l) => pxQueCabe(l, pxSub, util, 500))) : pxSub;
    const altoTitulo = lineas.length * pxT * 1.18;
    const altoSub = subLineas.length * pxS * 1.25;
    const total = altoTitulo + (subLineas.length ? altoSub + 4 : 0);
    const y0 = n.y - total / 2;
    let forma;
    if (n.forma === "rombo") {
      forma = /* @__PURE__ */ React.createElement("polygon", { points: `${n.x},${n.y - n.h / 2} ${n.x + n.w / 2},${n.y} ${n.x},${n.y + n.h / 2} ${n.x - n.w / 2},${n.y}` });
    } else if (n.forma === "circulo") {
      forma = /* @__PURE__ */ React.createElement("circle", { cx: n.x, cy: n.y, r: n.w / 2 });
    } else {
      const rx = n.forma === "pildora" ? n.h / 2 : 14;
      forma = /* @__PURE__ */ React.createElement("rect", { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx });
    }
    return /* @__PURE__ */ React.createElement("g", { className: `nodo ${clase}`, style: estilo }, forma, lineas.map((l, k) => /* @__PURE__ */ React.createElement(
      "text",
      {
        key: `t${k}`,
        x: n.x,
        y: y0 + pxT * 1.18 * (k + 0.5),
        textAnchor: "middle",
        dominantBaseline: "central",
        fontSize: pxT,
        fontWeight: pesoTitulo,
        className: "t-titulo",
        style: { fontFamily: `"${familia}", sans-serif` }
      },
      l
    )), subLineas.map((l, k) => /* @__PURE__ */ React.createElement(
      "text",
      {
        key: `s${k}`,
        x: n.x,
        y: y0 + altoTitulo + 4 + pxS * 1.25 * (k + 0.5),
        textAnchor: "middle",
        dominantBaseline: "central",
        fontSize: pxS,
        fontWeight: 500,
        className: "t-suave"
      },
      l
    )));
  }
  function Marca({ id, clase }) {
    return /* @__PURE__ */ React.createElement("marker", { id, viewBox: "0 0 10 10", refX: "9.5", refY: "5", markerWidth: "9", markerHeight: "9", orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" }, /* @__PURE__ */ React.createElement("path", { d: "M0 0 10 5 0 10z", className: clase }));
  }
  function Punta({ id }) {
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Marca, { id, clase: "relleno-tenue" }), /* @__PURE__ */ React.createElement(Marca, { id: `${id}-a`, clase: "relleno-acento" }), /* @__PURE__ */ React.createElement(Marca, { id: `${id}-b`, clase: "relleno-acento-2" }));
  }
  var puntaDe = (idPunta, clase) => /flecha-encendida-2/.test(clase) ? `${idPunta}-b` : /flecha-encendida/.test(clase) ? `${idPunta}-a` : idPunta;
  function caminoFlecha(de, a, curva = 0) {
    const mx = (de.x + a.x) / 2;
    const my = (de.y + a.y) / 2;
    const dx = a.x - de.x;
    const dy = a.y - de.y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const c = { x: mx + nx * curva, y: my + ny * curva };
    const p1 = puntoBorde(de, curva ? c : a);
    const p2 = puntoBorde(a, curva ? c : de);
    const d = curva ? `M${p1.x} ${p1.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}` : `M${p1.x} ${p1.y} L${p2.x} ${p2.y}`;
    const medio = curva ? { x: 0.25 * p1.x + 0.5 * c.x + 0.25 * p2.x, y: 0.25 * p1.y + 0.5 * c.y + 0.25 * p2.y } : { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    return { d, p1, p2, c, medio, normal: { x: nx, y: ny } };
  }
  function Flecha({ de, a, curva = 0, rotulo, idPunta, clase = "", punteada = false, desplazar = { x: 0, y: 0 }, pxRotulo = 15, estilo }) {
    const g = caminoFlecha(de, a, curva);
    const anchoR = rotulo ? ancho(rotulo, pxRotulo, 600) + 16 : 0;
    const cx = g.medio.x + desplazar.x;
    const cy = g.medio.y + desplazar.y;
    return /* @__PURE__ */ React.createElement("g", { className: `flecha ${clase}`, style: estilo }, /* @__PURE__ */ React.createElement("path", { d: g.d, className: `arista ${punteada ? "punteada" : ""}`, markerEnd: `url(#${puntaDe(idPunta, clase)})`, fill: "none" }), rotulo ? /* @__PURE__ */ React.createElement("g", { className: "rotulo-flecha" }, /* @__PURE__ */ React.createElement("rect", { x: cx - anchoR / 2, y: cy - pxRotulo * 0.85, width: anchoR, height: pxRotulo * 1.7, rx: pxRotulo * 0.85 }), /* @__PURE__ */ React.createElement("text", { x: cx, y: cy, textAnchor: "middle", dominantBaseline: "central", fontSize: pxRotulo, fontWeight: 600 }, rotulo)) : null);
  }
  function Chip({ x, y, texto, px = 15, clase = "" }) {
    const w = ancho(texto, px, 700) + 22;
    return /* @__PURE__ */ React.createElement("g", { className: `chip ${clase}` }, /* @__PURE__ */ React.createElement("rect", { x: x - w / 2, y: y - px * 0.95, width: w, height: px * 1.9, rx: px * 0.95 }), /* @__PURE__ */ React.createElement("text", { x, y, textAnchor: "middle", dominantBaseline: "central", fontSize: px, fontWeight: 700 }, texto));
  }

  // src/mapa.jsx
  function CicloAgente({ x0 = 0, y0 = 0, escala = 1, encendidos = [], idPunta, quieto, particulas = true, decide }) {
    const s = escala;
    const N = {
      pedido: nodo(x0 + 92 * s, y0 + 110 * s, 150 * s, 62 * s, "pildora"),
      modelo: nodo(x0 + 330 * s, y0 + 110 * s, 170 * s, 84 * s),
      decision: nodo(x0 + 600 * s, y0 + 110 * s, 230 * s, 128 * s, "rombo"),
      herramientas: nodo(x0 + 600 * s, y0 + 282 * s, 210 * s, 76 * s),
      respuesta: nodo(x0 + 900 * s, y0 + 110 * s, 220 * s, 70 * s, "pildora")
    };
    const on = (id) => encendidos.includes(id);
    const cls = (id) => encendidos.length === 0 ? "" : on(id) ? "acento nodo-encendido" : "nodo-apagado";
    const vuelta = caminoFlecha(N.herramientas, N.modelo, -70 * s);
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: N.pedido, a: N.modelo, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.modelo, a: N.decision, idPunta, clase: on("ciclo") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.respuesta, rotulo: "no", idPunta, pxRotulo: 15 * s, clase: on("parada") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.herramientas, rotulo: "sí", idPunta, pxRotulo: 15 * s, clase: on("ciclo") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(
      Flecha,
      {
        de: N.herramientas,
        a: N.modelo,
        curva: -70 * s,
        rotulo: "resultado",
        idPunta,
        pxRotulo: 15 * s,
        clase: on("ciclo") ? "flecha-encendida" : ""
      }
    ), particulas && on("ciclo") ? /* @__PURE__ */ React.createElement(Particulas, { d: vuelta.d, n: 2, c: "var(--acento)", dur: 3.2, r: 5 * s, quieto }) : null, /* @__PURE__ */ React.createElement(Nodo, { n: N.pedido, titulo: "Pedido", px: 21 * s, clase: cls("pedido") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.modelo, titulo: "Modelo", sub: "decide el paso", px: 23 * s, pxSub: 14 * s, clase: cls("modelo") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.decision, titulo: ["¿Pidió una", "herramienta?"], px: 19 * s, clase: cls("decision") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.herramientas, titulo: "Herramientas", sub: "el programa las corre", px: 21 * s, pxSub: 14 * s, clase: cls("herramientas") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.respuesta, titulo: "Respuesta final", px: 20 * s, clase: cls("respuesta") }), decide ? /* @__PURE__ */ React.createElement(Chip, { x: N.decision.x, y: N.decision.y - 92 * s, texto: decide, px: 15 * s, clase: "chip-acento" }) : null, /* @__PURE__ */ React.createElement(Chip, { x: N.modelo.x - 10 * s, y: y0 + 282 * s, texto: "Pasos: 1, 2, 3… hasta el límite", px: 14 * s, clase: on("limite") ? "chip-acento" : "chip-tenue" }));
  }
  function FlujoPequeno({ x0, y0, s, idPunta, encendido }) {
    const N = {
      reporte: nodo(x0 + 70 * s, y0 + 110 * s, 120 * s, 58 * s, "pildora"),
      clasificar: nodo(x0 + 250 * s, y0 + 110 * s, 150 * s, 70 * s),
      buscar: nodo(x0 + 460 * s, y0 + 50 * s, 140 * s, 62 * s),
      responder: nodo(x0 + 460 * s, y0 + 190 * s, 150 * s, 62 * s)
    };
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: N.reporte, a: N.clasificar, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.clasificar, a: N.buscar, idPunta, punteada: true, clase: encendido ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.clasificar, a: N.responder, idPunta, punteada: true, clase: encendido ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.buscar, a: N.responder, idPunta }), /* @__PURE__ */ React.createElement(Nodo, { n: N.reporte, titulo: "Reporte", px: 18 * s }), /* @__PURE__ */ React.createElement(Nodo, { n: N.clasificar, titulo: "Clasificar", px: 19 * s, clase: encendido ? "acento-2 nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: N.buscar, titulo: "Buscar", px: 18 * s }), /* @__PURE__ */ React.createElement(Nodo, { n: N.responder, titulo: "Responder", px: 18 * s }), encendido ? /* @__PURE__ */ React.createElement(Chip, { x: N.clasificar.x, y: N.clasificar.y + 66 * s, texto: "decide el código", px: 14 * s, clase: "chip-acento-2" }) : null);
  }
  var PIE_MAPA = {
    41: [
      "El ciclo de un agente: el modelo decide cada paso, y las herramientas le devuelven un resultado.",
      "Este bloque trata el ciclo: qué percibe el modelo, qué decide y cuándo se detiene."
    ],
    42: [
      "El mismo ciclo del bloque 4.1, al lado de un flujo. En los dos hay rutas.",
      "Este bloque pregunta quién decide la ruta: el modelo, en el agente, o el código, en el flujo."
    ],
    sintesis: ["El ciclo completo: el modelo decide, las herramientas actúan y un límite lo protege."],
    sintesis42: ["Un agente y un flujo son grafos. Los separa quién decide la ruta: el modelo o el código."]
  };
  function MapaSesion({ paso = 0, final, quieto, modo = "41", completo = false }) {
    useFuentes();
    const idP = useIdSvg("punta-mapa");
    const p = final || completo ? 1 : paso;
    if (modo === "42") {
      return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama mapa-sesion", viewBox: "0 0 1160 330", role: "img", "aria-label": "El ciclo de un agente al lado de un flujo" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })), /* @__PURE__ */ React.createElement("text", { x: 300, y: 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 18, fontWeight: 700, className: "t-acento" }, "Agente"), /* @__PURE__ */ React.createElement("text", { x: 900, y: 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 18, fontWeight: 700, className: "t-acento-2" }, "Flujo"), /* @__PURE__ */ React.createElement(
        CicloAgente,
        {
          x0: 0,
          y0: 24,
          escala: 0.62,
          encendidos: p >= 1 ? ["decision"] : [],
          idPunta: idP,
          quieto,
          particulas: false,
          decide: p >= 1 ? "decide el modelo" : null
        }
      ), /* @__PURE__ */ React.createElement("line", { x1: 640, y1: 40, x2: 640, y2: 310, className: "separador" }), /* @__PURE__ */ React.createElement(FlujoPequeno, { x0: 680, y0: 60, s: 0.95, idPunta: idP, encendido: p >= 1 })), /* @__PURE__ */ React.createElement(Pie, { textos: completo ? PIE_MAPA.sintesis42 : PIE_MAPA[42], paso: completo ? 0 : p }));
    }
    const encendidos = modo === "sintesis" ? ["pedido", "modelo", "decision", "herramientas", "respuesta", "ciclo", "parada", "limite"] : p >= 1 ? ["modelo", "decision", "herramientas", "respuesta", "ciclo", "parada", "limite"] : [];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama mapa-sesion", viewBox: "0 0 1060 350", role: "img", "aria-label": "El ciclo de un agente: pedido, modelo, decisión, herramientas y respuesta final" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })), /* @__PURE__ */ React.createElement(CicloAgente, { x0: 20, y0: 0, escala: 1, encendidos, idPunta: idP, quieto })), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_MAPA[modo === "sintesis" ? "sintesis" : 41], paso: modo === "sintesis" ? 0 : p }));
  }
  var MINI = [
    { id: "pedido", corto: "Pedido" },
    { id: "modelo", corto: "Modelo" },
    { id: "decision", corto: "¿Herramienta?" },
    { id: "herramientas", corto: "Herramientas" },
    { id: "respuesta", corto: "Respuesta" },
    { id: "limite", corto: "Límite" }
  ];
  function Minimapa({ resaltar = "" }) {
    useFuentes();
    const idM = useIdSvg("punta-mini");
    const activos = resaltar.split(",").map((s) => s.trim()).filter(Boolean);
    const gap = 16;
    const w = (1200 - gap * (MINI.length - 1)) / MINI.length;
    const y0 = 10;
    const h = 56;
    return /* @__PURE__ */ React.createElement("svg", { className: "diagrama minimapa", viewBox: "0 0 1200 76", role: "img", "aria-label": `Mapa de la sesión. Esta parte: ${activos.join(", ")}` }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("marker", { id: idM, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto" }, /* @__PURE__ */ React.createElement("path", { d: "M0 0 10 5 0 10z", className: "relleno-tenue" }))), MINI.slice(0, -1).map((n, i) => {
      const xa = i * (w + gap) + w;
      return /* @__PURE__ */ React.createElement("path", { key: n.id, className: "arista", d: `M${xa + 1} ${y0 + h / 2} H${xa + gap - 2}`, markerEnd: `url(#${idM})` });
    }), MINI.map((n, i) => {
      const on = activos.includes(n.id);
      const px = Math.min(26, 26 * (w - 18) / Math.max(1, ancho(n.corto, 26, 700, "Space Grotesk")));
      return /* @__PURE__ */ React.createElement("g", { key: n.id, className: `nodo ${on ? "acento mini-activo" : "mini-apagado"}` }, /* @__PURE__ */ React.createElement("rect", { x: i * (w + gap), y: y0, width: w, height: h, rx: 14 }), /* @__PURE__ */ React.createElement("text", { x: i * (w + gap) + w / 2, y: y0 + h / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: px, className: "t-titulo" }, n.corto));
    }));
  }

  // ../ejemplos/datos/agente_s4.json
  var agente_s4_default = {
    fecha: "2026-11-29",
    modelo: "claude-haiku-5-5",
    tokenizer: "o200k_base (tiktoken 0.14.0); cada API cuenta con su propio tokenizer",
    versiones: {
      langchain: "1.5.0",
      "langchain-core": "1.8.0",
      langgraph: "1.2.22"
    },
    precios_usd_millon: {
      entrada: 0.1,
      salida: 0.5
    },
    instrucciones: "Eres el asistente de dependencias de FotoNube, una app de fotos. Usa las herramientas para consultar las versiones de los paquetes. Responde en una o dos oraciones.",
    tokens_instrucciones: 38,
    tokens_herramientas: 110,
    herramientas: [
      {
        nombre: "version_instalada",
        descripcion: "Devuelve la versión de un paquete que usa FotoNube hoy.",
        parametros: {
          properties: {
            paquete: {
              type: "string"
            }
          },
          required: [
            "paquete"
          ],
          type: "object"
        }
      },
      {
        nombre: "ultima_version",
        descripcion: "Devuelve la última versión publicada de un paquete.",
        parametros: {
          properties: {
            paquete: {
              type: "string"
            }
          },
          required: [
            "paquete"
          ],
          type: "object"
        }
      }
    ],
    tabla: [
      {
        paquete: "visorpix",
        para: "mostrar las fotos",
        instalada: "2.3.0",
        ultima: "2.5.1"
      },
      {
        paquete: "nubesync",
        para: "sincronizar con la nube",
        instalada: "4.0.2",
        ultima: "4.0.2"
      },
      {
        paquete: "filtrolab",
        para: "aplicar filtros",
        instalada: "1.8.0",
        ultima: "2.0.0"
      },
      {
        paquete: "subidafacil",
        para: "subir las fotos",
        instalada: "3.1.4",
        ultima: "3.2.0"
      },
      {
        paquete: "miniatura",
        para: "crear miniaturas",
        instalada: "0.9.7",
        ultima: "0.9.7"
      }
    ],
    trazas: {
      dos_herramientas: {
        pregunta: "¿Está al día visorpix?",
        mensajes: [
          {
            nodo: "entrada",
            texto: "¿Está al día visorpix?",
            tipo: "usuario"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "version_instalada",
                args: {
                  paquete: "visorpix"
                }
              }
            ],
            tokens_entrada: 156,
            tokens_salida: 19
          },
          {
            nodo: "tools",
            texto: "visorpix 2.3.0",
            tipo: "herramienta",
            herramienta: "version_instalada",
            estado: "success"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "ultima_version",
                args: {
                  paquete: "visorpix"
                }
              }
            ],
            tokens_entrada: 183,
            tokens_salida: 18
          },
          {
            nodo: "tools",
            texto: "visorpix 2.5.1",
            tipo: "herramienta",
            herramienta: "ultima_version",
            estado: "success"
          },
          {
            nodo: "model",
            texto: "No. FotoNube usa visorpix 2.3.0, y la última versión publicada es la 2.5.1.",
            tipo: "modelo",
            llamadas: [],
            tokens_entrada: 209,
            tokens_salida: 30
          }
        ],
        pasos: 5,
        llamadas_modelo: 3,
        llamadas_herramientas: 2,
        tokens_entrada_total: 548,
        tokens_salida_total: 67,
        costo_usd: 883e-7,
        termino: true,
        segundos: null,
        modo: "simulado"
      },
      sin_herramientas: {
        pregunta: "¿Qué es una dependencia?",
        mensajes: [
          {
            nodo: "entrada",
            texto: "¿Qué es una dependencia?",
            tipo: "usuario"
          },
          {
            nodo: "model",
            texto: "Una dependencia es un paquete de software que tu app necesita para funcionar. Por ejemplo, FotoNube usa visorpix para mostrar las fotos.",
            tipo: "modelo",
            llamadas: [],
            tokens_entrada: 153,
            tokens_salida: 29
          }
        ],
        pasos: 1,
        llamadas_modelo: 1,
        llamadas_herramientas: 0,
        tokens_entrada_total: 153,
        tokens_salida_total: 29,
        costo_usd: 298e-7,
        termino: true,
        segundos: null,
        modo: "simulado"
      },
      herramienta_falla: {
        pregunta: "¿Cuál es la última versión de visorpix?",
        mensajes: [
          {
            nodo: "entrada",
            texto: "¿Cuál es la última versión de visorpix?",
            tipo: "usuario"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "ultima_version",
                args: {
                  paquete: "visorpix"
                }
              }
            ],
            tokens_entrada: 159,
            tokens_salida: 18
          },
          {
            nodo: "tools",
            texto: "Error de la herramienta: El registro de paquetes no responde.",
            tipo: "herramienta",
            herramienta: "ultima_version",
            estado: "error"
          },
          {
            nodo: "model",
            texto: "No pude consultar la última versión de visorpix: el registro de paquetes no responde. Intenta de nuevo en unos minutos.",
            tipo: "modelo",
            llamadas: [],
            tokens_entrada: 189,
            tokens_salida: 26
          }
        ],
        pasos: 3,
        llamadas_modelo: 2,
        llamadas_herramientas: 1,
        tokens_entrada_total: 348,
        tokens_salida_total: 44,
        costo_usd: 568e-7,
        termino: true,
        segundos: null,
        modo: "simulado"
      },
      bucle: {
        pregunta: "¿Está al día fotolab?",
        mensajes: [
          {
            nodo: "entrada",
            texto: "¿Está al día fotolab?",
            tipo: "usuario"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "ultima_version",
                args: {
                  paquete: "fotolab"
                }
              }
            ],
            tokens_entrada: 155,
            tokens_salida: 18
          },
          {
            nodo: "tools",
            texto: "No encontré el paquete «fotolab».",
            tipo: "herramienta",
            herramienta: "ultima_version",
            estado: "success"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "ultima_version",
                args: {
                  paquete: "fotolab"
                }
              }
            ],
            tokens_entrada: 182,
            tokens_salida: 18
          },
          {
            nodo: "tools",
            texto: "No encontré el paquete «fotolab».",
            tipo: "herramienta",
            herramienta: "ultima_version",
            estado: "success"
          },
          {
            nodo: "model",
            texto: "",
            tipo: "modelo",
            llamadas: [
              {
                nombre: "ultima_version",
                args: {
                  paquete: "fotolab"
                }
              }
            ],
            tokens_entrada: 209,
            tokens_salida: 18
          },
          {
            nodo: "tools",
            texto: "No encontré el paquete «fotolab».",
            tipo: "herramienta",
            herramienta: "ultima_version",
            estado: "success"
          },
          {
            nodo: "middleware",
            texto: "Model call limits exceeded: run limit (3/3)",
            tipo: "modelo",
            llamadas: []
          }
        ],
        pasos: 6,
        llamadas_modelo: 3,
        llamadas_herramientas: 3,
        tokens_entrada_total: 546,
        tokens_salida_total: 54,
        costo_usd: 816e-7,
        termino: false,
        segundos: null,
        modo: "simulado"
      }
    },
    mensajes_reales: {
      recursion: {
        tipo: "GraphRecursionError",
        mensaje: "Recursion limit of 9999 reached without hitting a stop condition. You can increase the limit by setting the `recursion_limit` config key."
      },
      limite_llamadas: "Model call limits exceeded: run limit (3/3)",
      error_herramienta: "Error de la herramienta: El registro de paquetes no responde."
    },
    mermaid_agente: "---\nconfig:\n  flowchart:\n    curve: linear\n---\ngraph TD;\n	__start__([<p>__start__</p>]):::first\n	model(model)\n	tools(tools<hr/><small><em>__tools = version_instalada, ultima_version</em></small>)\n	__end__([<p>__end__</p>]):::last\n	__start__ --> model;\n	model -.-> __end__;\n	model -.-> tools;\n	tools -.-> model;\n	classDef default fill:#f2f0ff,line-height:1.2\n	classDef first fill-opacity:0\n	classDef last fill:#bfb6fc\n",
    stream_updates: [
      [
        "model"
      ],
      [
        "tools"
      ],
      [
        "model"
      ],
      [
        "tools"
      ],
      [
        "model"
      ]
    ],
    estados_historial: 7
  };

  // ../ejemplos/datos/triaje_s4.json
  var triaje_s4_default = {
    fecha: "2026-11-29",
    modo: "simulado",
    tokenizer: "o200k_base (tiktoken 0.14.0); cada API cuenta con su propio tokenizer",
    precios_usd_millon: {
      entrada: 0.1,
      salida: 0.5
    },
    reportes: {
      "R-01": "Desde ayer la app se cierra cada vez que subo una foto desde la galería. Uso un Pixel 8 con Android 15 y la versión 4.2.1.",
      "R-02": "La galería tarda mucho en cargar cuando tengo más de mil fotos.",
      "R-03": "No puedo iniciar sesión: me dice que mi correo no existe.",
      "R-04": "Sería útil poder ordenar los álbumes por nombre.",
      "R-05": "La app me cobró dos veces la suscripción."
    },
    esperado: {
      "R-01": {
        categoria: "fallo de la app",
        prioridad: "alta",
        equipo: "móvil",
        problema: "P-07"
      },
      "R-02": {
        categoria: "rendimiento",
        prioridad: "media",
        equipo: "móvil",
        problema: null
      },
      "R-03": {
        categoria: "cuenta y acceso",
        prioridad: "alta",
        equipo: "cuentas",
        problema: null
      },
      "R-04": {
        categoria: "solicitud de función",
        prioridad: "baja",
        equipo: "producto",
        problema: null
      },
      "R-05": {
        categoria: null,
        prioridad: null,
        equipo: null,
        problema: null
      }
    },
    problemas_conocidos: {
      "P-07": "La app se cierra al subir fotos desde la galería en Android 15 con la versión 4.2.1. Arreglo previsto en la 4.2.2."
    },
    equipos: {
      "fallo de la app": "móvil",
      rendimiento: "móvil",
      interfaz: "web",
      "cuenta y acceso": "cuentas",
      "solicitud de función": "producto"
    },
    programa: [
      "g = StateGraph(Triaje)",
      'g.add_node("clasificar", clasificar)',
      'g.add_node("buscar", buscar_conocido)',
      'g.add_node("responder", responder)',
      'g.add_edge(START, "clasificar")',
      "def ruta(estado):",
      '    return "buscar" if estado["categoria"] == "fallo de la app" else "responder"',
      'g.add_conditional_edges("clasificar", ruta, ["buscar", "responder"])',
      'g.add_edge("buscar", "responder")',
      'g.add_edge("responder", END)',
      "triaje = g.compile()",
      'resultado = triaje.invoke({"reporte": "La app se cierra al subir una foto."})'
    ],
    mermaid_flujo: "---\nconfig:\n  flowchart:\n    curve: linear\n---\ngraph TD;\n	__start__([<p>__start__</p>]):::first\n	clasificar(clasificar)\n	buscar(buscar)\n	responder(responder)\n	__end__([<p>__end__</p>]):::last\n	__start__ --> clasificar;\n	buscar --> responder;\n	clasificar -.-> buscar;\n	clasificar -.-> responder;\n	responder --> __end__;\n	classDef default fill:#f2f0ff,line-height:1.2\n	classDef first fill-opacity:0\n	classDef last fill:#bfb6fc\n",
    resultado_programa: {
      reporte: "La app se cierra al subir una foto.",
      categoria: "fallo de la app",
      problema: "ninguno",
      respuesta: "Gracias por avisarnos. Ya lo estamos revisando."
    },
    prueba_nodo: {
      entrada: "Desde ayer la app se cierra cada vez que subo una foto desde la galería. Uso un Pixel 8 con Android 15 y la versión 4.2.1.",
      salida: {
        categoria: "fallo de la app"
      }
    },
    tres_formas_r01: {
      llm_directo: {
        nodos: [
          "modelo"
        ],
        pasos: 1,
        llamadas_modelo: 1,
        llamadas_herramientas: 0,
        tokens_entrada: 199,
        tokens_salida: 73,
        costo_usd: 564e-7
      },
      flujo: {
        nodos: [
          "clasificar",
          "buscar",
          "responder"
        ],
        pasos: 3,
        llamadas_modelo: 2,
        llamadas_herramientas: 0,
        tokens_entrada: 199,
        tokens_salida: 48,
        costo_usd: 439e-7
      },
      agente: {
        nodos: [
          "model",
          "tools",
          "model",
          "tools",
          "model"
        ],
        pasos: 5,
        llamadas_modelo: 3,
        llamadas_herramientas: 2,
        tokens_entrada: 825,
        tokens_salida: 124,
        costo_usd: 1445e-7
      }
    },
    flujo_r04: {
      nodos: [
        "clasificar",
        "responder"
      ],
      pasos: 2,
      llamadas_modelo: 2,
      llamadas_herramientas: 0,
      tokens_entrada: 103,
      tokens_salida: 18,
      costo_usd: 193e-7
    },
    respuesta_r01: "Gracias por avisarnos. Es un problema conocido en Android 15 con la versión 4.2.1, y el arreglo llega en la 4.2.2. Ya lo tiene el equipo móvil."
  };

  // ../ejemplos/datos/cuentas_s4.json
  var cuentas_s4_default = {
    errores: {
      "0.99": [
        0.99,
        0.9801,
        0.9703,
        0.9606,
        0.951,
        0.9415,
        0.9321,
        0.9227,
        0.9135,
        0.9044,
        0.8953,
        0.8864,
        0.8775,
        0.8687,
        0.8601,
        0.8515,
        0.8429,
        0.8345,
        0.8262,
        0.8179
      ],
      "0.95": [
        0.95,
        0.9025,
        0.8574,
        0.8145,
        0.7738,
        0.7351,
        0.6983,
        0.6634,
        0.6302,
        0.5987,
        0.5688,
        0.5404,
        0.5133,
        0.4877,
        0.4633,
        0.4401,
        0.4181,
        0.3972,
        0.3774,
        0.3585
      ],
      "0.90": [
        0.9,
        0.81,
        0.729,
        0.6561,
        0.5905,
        0.5314,
        0.4783,
        0.4305,
        0.3874,
        0.3487,
        0.3138,
        0.2824,
        0.2542,
        0.2288,
        0.2059,
        0.1853,
        0.1668,
        0.1501,
        0.1351,
        0.1216
      ],
      "0.80": [
        0.8,
        0.64,
        0.512,
        0.4096,
        0.3277,
        0.2621,
        0.2097,
        0.1678,
        0.1342,
        0.1074,
        0.0859,
        0.0687,
        0.055,
        0.044,
        0.0352,
        0.0281,
        0.0225,
        0.018,
        0.0144,
        0.0115
      ]
    },
    bucle: {
      tokens_primera_llamada: 155,
      tokens_por_vuelta: 27,
      tokens_salida_por_llamada: 18,
      hasta_20: [
        {
          vueltas: 1,
          tokens_entrada_ultima: 155,
          costo_acumulado_usd: 24e-6
        },
        {
          vueltas: 2,
          tokens_entrada_ultima: 182,
          costo_acumulado_usd: 52e-6
        },
        {
          vueltas: 3,
          tokens_entrada_ultima: 209,
          costo_acumulado_usd: 82e-6
        },
        {
          vueltas: 4,
          tokens_entrada_ultima: 236,
          costo_acumulado_usd: 114e-6
        },
        {
          vueltas: 5,
          tokens_entrada_ultima: 263,
          costo_acumulado_usd: 15e-5
        },
        {
          vueltas: 6,
          tokens_entrada_ultima: 290,
          costo_acumulado_usd: 188e-6
        },
        {
          vueltas: 7,
          tokens_entrada_ultima: 317,
          costo_acumulado_usd: 228e-6
        },
        {
          vueltas: 8,
          tokens_entrada_ultima: 344,
          costo_acumulado_usd: 272e-6
        },
        {
          vueltas: 9,
          tokens_entrada_ultima: 371,
          costo_acumulado_usd: 318e-6
        },
        {
          vueltas: 10,
          tokens_entrada_ultima: 398,
          costo_acumulado_usd: 367e-6
        },
        {
          vueltas: 11,
          tokens_entrada_ultima: 425,
          costo_acumulado_usd: 418e-6
        },
        {
          vueltas: 12,
          tokens_entrada_ultima: 452,
          costo_acumulado_usd: 472e-6
        },
        {
          vueltas: 13,
          tokens_entrada_ultima: 479,
          costo_acumulado_usd: 529e-6
        },
        {
          vueltas: 14,
          tokens_entrada_ultima: 506,
          costo_acumulado_usd: 589e-6
        },
        {
          vueltas: 15,
          tokens_entrada_ultima: 533,
          costo_acumulado_usd: 651e-6
        },
        {
          vueltas: 16,
          tokens_entrada_ultima: 560,
          costo_acumulado_usd: 716e-6
        },
        {
          vueltas: 17,
          tokens_entrada_ultima: 587,
          costo_acumulado_usd: 784e-6
        },
        {
          vueltas: 18,
          tokens_entrada_ultima: 614,
          costo_acumulado_usd: 854e-6
        },
        {
          vueltas: 19,
          tokens_entrada_ultima: 641,
          costo_acumulado_usd: 927e-6
        },
        {
          vueltas: 20,
          tokens_entrada_ultima: 668,
          costo_acumulado_usd: 1003e-6
        }
      ],
      limite_create_agent: {
        pasos: 9999,
        vueltas: 4999,
        tokens_entrada_ultima: 135101,
        costo_acumulado_usd: 95.07,
        vuelta_que_cruza_100k: 3699
      },
      supuestos: "Cada vuelta suma los mismos tokens: una llamada repetida y su resultado. Tokens contados con o200k_base. Precios de Claude Haiku 5.5, con tarifa de contexto largo por encima de 100 000 tokens de entrada. Es una cuenta, no una corrida."
    },
    precios: {
      hasta_100k: {
        entrada: 0.1,
        salida: 0.5
      },
      por_encima_100k: {
        entrada: 0.5,
        salida: 2.5
      }
    }
  };

  // src/datos.jsx
  var PRECIOS = agente_s4_default.precios_usd_millon;
  function usd(n, dec = 6) {
    return `USD ${Number(n).toFixed(dec)}`;
  }
  function marcaTraza(traza) {
    return traza && traza.modo === "en_vivo" ? `Real · Claude Haiku 5.5 · ${agente_s4_default.fecha}` : "Simulada";
  }
  var TRAZAS = agente_s4_default.trazas;
  var INSTRUCCIONES = agente_s4_default.instrucciones;
  var TOKENS_FIJOS = agente_s4_default.tokens_instrucciones + agente_s4_default.tokens_herramientas;
  var MENSAJES_REALES = agente_s4_default.mensajes_reales;

  // src/agente.jsx
  var { useState: useState2 } = React;
  function LlamadaACiclo({ paso = 0, final, quieto }) {
    useFuentes();
    const id = useIdSvg("punta-ciclo");
    const p = final ? 1 : paso;
    const T = nodo(260, 70, 170, 50, "pildora");
    const M1 = nodo(260, 165, 190, 66);
    const R1 = nodo(260, 260, 170, 50, "pildora");
    const P = nodo(680, 70, 150, 50, "pildora");
    const M2 = nodo(680, 165, 180, 66);
    const H = nodo(1040, 165, 200, 66);
    const R2 = nodo(680, 260, 200, 50, "pildora");
    const vuelta = caminoFlecha(H, M2, -40);
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1160 300", role: "img", "aria-label": "La capa 2 hace una llamada; un agente repite la llamada en un ciclo" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("text", { x: 260, y: 16, textAnchor: "middle", dominantBaseline: "central", fontSize: 21, fontWeight: 700, className: "t-titulo" }, "La capa 2: una llamada"), /* @__PURE__ */ React.createElement(Flecha, { de: T, a: M1, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: M1, a: R1, idPunta: id }), /* @__PURE__ */ React.createElement(Nodo, { n: T, titulo: "Texto", px: 19 }), /* @__PURE__ */ React.createElement(Nodo, { n: M1, titulo: "Modelo", sub: "una sola llamada", px: 21, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: R1, titulo: "Registro", px: 19 }), /* @__PURE__ */ React.createElement("line", { x1: 505, y1: 10, x2: 505, y2: 290, className: "separador" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, /* @__PURE__ */ React.createElement("text", { x: 860, y: 16, textAnchor: "middle", dominantBaseline: "central", fontSize: 21, fontWeight: 700, className: "t-titulo t-acento" }, "Un agente: un ciclo"), /* @__PURE__ */ React.createElement(Flecha, { de: P, a: M2, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: M2, a: H, curva: -40, idPunta: id, clase: "flecha-encendida", rotulo: "pide" }), /* @__PURE__ */ React.createElement(Flecha, { de: H, a: M2, curva: -40, idPunta: id, clase: "flecha-encendida", rotulo: "resultado" }), /* @__PURE__ */ React.createElement(Flecha, { de: M2, a: R2, idPunta: id }), p >= 1 ? /* @__PURE__ */ React.createElement(Particulas, { d: vuelta.d, n: 2, c: "var(--acento)", dur: 2.8, r: 5, quieto }) : null, /* @__PURE__ */ React.createElement(Nodo, { n: P, titulo: "Pedido", px: 19 }), /* @__PURE__ */ React.createElement(Nodo, { n: M2, titulo: "Modelo", sub: "decide cada paso", px: 21, pxSub: 14, clase: "acento nodo-encendido" }), /* @__PURE__ */ React.createElement(Nodo, { n: H, titulo: "Herramientas", sub: "el programa las corre", px: 20, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: R2, titulo: "Respuesta final", px: 19 }))));
  }
  function AgenteEntorno() {
    useFuentes();
    const id = useIdSvg("punta-entorno");
    const A = nodo(290, 180, 360, 250);
    const E = nodo(900, 180, 320, 250);
    const S = nodo(385, 110, 150, 52);
    const Ac = nodo(385, 250, 150, 52);
    const Q = nodo(190, 180, 74, 74, "circulo");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1160 340", role: "img", "aria-label": "Un agente percibe su entorno con sensores y actúa sobre él con actuadores" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("g", { className: "nodo acento" }, /* @__PURE__ */ React.createElement("rect", { x: A.x - A.w / 2, y: A.y - A.h / 2, width: A.w, height: A.h, rx: 18 })), /* @__PURE__ */ React.createElement("text", { x: A.x, y: A.y - A.h / 2 - 22, textAnchor: "middle", dominantBaseline: "central", fontSize: 22, fontWeight: 700, className: "t-acento" }, "Agente"), /* @__PURE__ */ React.createElement(Flecha, { de: S, a: Q, curva: -18, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: Q, a: Ac, curva: -18, idPunta: id }), /* @__PURE__ */ React.createElement(Nodo, { n: S, titulo: "Sensores", px: 18 }), /* @__PURE__ */ React.createElement(Nodo, { n: Ac, titulo: "Actuadores", px: 18 }), /* @__PURE__ */ React.createElement(Nodo, { n: Q, titulo: "?", px: 30, clase: "acento-2" }), /* @__PURE__ */ React.createElement("g", { className: "nodo acento-2" }, /* @__PURE__ */ React.createElement("rect", { x: E.x - E.w / 2, y: E.y - E.h / 2, width: E.w, height: E.h, rx: 18 })), /* @__PURE__ */ React.createElement("text", { x: E.x, y: E.y - E.h / 2 - 22, textAnchor: "middle", dominantBaseline: "central", fontSize: 22, fontWeight: 700, className: "t-acento-2" }, "Entorno"), /* @__PURE__ */ React.createElement("text", { x: E.x, y: E.y, textAnchor: "middle", dominantBaseline: "central", fontSize: 18, className: "t-suave" }, "la parte del mundo que importa"), /* @__PURE__ */ React.createElement(Flecha, { de: nodo(E.x - E.w / 2 + 1, S.y, 2, 2), a: S, rotulo: "percepciones", idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: Ac, a: nodo(E.x - E.w / 2 - 1, Ac.y, 2, 2), rotulo: "acciones", idPunta: id })));
  }
  var REACT_TAREAS = [
    { tarea: "HotpotQA", medida: "exactitud de la respuesta", barras: [["Solo razonar (CoT)", 29.4], ["Solo actuar (Act)", 25.7], ["ReAct", 27.4]] },
    { tarea: "FEVER", medida: "exactitud", barras: [["Solo razonar (CoT)", 56.3], ["Solo actuar (Act)", 58.9], ["ReAct", 60.9]] },
    { tarea: "ALFWorld", medida: "tareas logradas, mejor de 6", barras: [["Solo actuar (Act)", 45], ["ReAct", 71]] },
    { tarea: "WebShop", medida: "compras logradas", barras: [["Solo actuar (Act)", 30.1], ["ReAct", 40]] }
  ];
  var COLOR_METODO = { "Solo razonar (CoT)": "var(--t2)", "Solo actuar (Act)": "var(--t4)", ReAct: "var(--acento)" };
  function ResultadosReAct() {
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo resultados-react" }, /* @__PURE__ */ React.createElement("div", { className: "rr-paneles" }, REACT_TAREAS.map((t) => /* @__PURE__ */ React.createElement("div", { key: t.tarea, className: "rr-panel" }, /* @__PURE__ */ React.createElement("h3", null, t.tarea), /* @__PURE__ */ React.createElement("p", { className: "rr-medida" }, t.medida, ", %"), t.barras.map(([m, v]) => /* @__PURE__ */ React.createElement("div", { key: m, className: `rr-barra ${m === "ReAct" ? "rr-react" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "rr-metodo" }, m), /* @__PURE__ */ React.createElement("span", { className: "rr-pista" }, /* @__PURE__ */ React.createElement("span", { className: "rr-valor", style: { width: `${v}%`, background: COLOR_METODO[m] } })), /* @__PURE__ */ React.createElement("b", null, v.toFixed(1))))))));
  }
  var PIE_PDA = [
    "Un agente con un LLM: el pedido entra, el modelo decide y una herramienta actúa.",
    "Percibe: el modelo lee el pedido del usuario.",
    "Decide: ¿responder ya, o usar una herramienta?",
    "Actúa: pide una herramienta, y el programa la ejecuta.",
    "El resultado vuelve al modelo. Es lo que percibe en el paso siguiente.",
    "Cuando ya no necesita herramientas, responde. El ciclo se cierra."
  ];
  function PercibirDecidirActuar({ paso = 0, final, quieto }) {
    useFuentes();
    const id = useIdSvg("punta-pda");
    const p = final ? 5 : paso;
    const P = nodo(110, 150, 170, 66, "pildora");
    const M = nodo(420, 150, 230, 104);
    const H = nodo(760, 150, 210, 86);
    const R = nodo(420, 330, 240, 66, "pildora");
    const vuelta = caminoFlecha(H, M, -80);
    const luz = (k) => p >= k ? "acento nodo-encendido" : p > 0 ? "nodo-apagado" : "";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1000 400", role: "img", "aria-label": "Percibir, decidir y actuar" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement(Flecha, { de: P, a: M, rotulo: "percibe", idPunta: id, clase: p >= 1 ? "flecha-encendida" : "flecha-tenue" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 3) }, /* @__PURE__ */ React.createElement(Flecha, { de: M, a: H, curva: -60, rotulo: "actúa", idPunta: id, clase: "flecha-encendida" })), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 4) }, /* @__PURE__ */ React.createElement(Flecha, { de: H, a: M, curva: -60, rotulo: "resultado", idPunta: id, clase: "flecha-encendida" }), /* @__PURE__ */ React.createElement(Particulas, { d: vuelta.d, n: 2, c: "var(--acento)", dur: 2.6, r: 5, quieto: quieto || p < 4 })), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 5) }, /* @__PURE__ */ React.createElement(Flecha, { de: M, a: R, rotulo: "responde", idPunta: id, clase: "flecha-encendida" })), /* @__PURE__ */ React.createElement(Nodo, { n: P, titulo: "Pedido", px: 22, clase: luz(1) }), /* @__PURE__ */ React.createElement(Nodo, { n: M, titulo: "Modelo", sub: p >= 2 ? ["¿responder o usar", "una herramienta?"] : "el motor de decisión", px: 24, pxSub: 14, clase: luz(2) }), /* @__PURE__ */ React.createElement(Nodo, { n: H, titulo: "Herramienta", sub: "el programa la ejecuta", px: 22, pxSub: 14, clase: p >= 3 ? "acento nodo-encendido" : p > 0 ? "nodo-apagado" : "" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 5) }, /* @__PURE__ */ React.createElement(Nodo, { n: R, titulo: "Respuesta final", px: 22, clase: "exito" }))), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_PDA, paso: p }));
  }
  var LINEAS_REACT = [
    { tipo: "pedido", rotulo: "Pedido", texto: "¿Está al día visorpix?" },
    { tipo: "pensamiento", rotulo: "Pensamiento", texto: "Necesito la versión que usa FotoNube." },
    { tipo: "accion", rotulo: "Acción", texto: 'version_instalada("visorpix")' },
    { tipo: "observacion", rotulo: "Observación", texto: "visorpix 2.3.0" },
    { tipo: "pensamiento", rotulo: "Pensamiento", texto: "Ahora, la última versión publicada." },
    { tipo: "accion", rotulo: "Acción", texto: 'ultima_version("visorpix")' },
    { tipo: "observacion", rotulo: "Observación", texto: "visorpix 2.5.1" },
    { tipo: "respuesta", rotulo: "Respuesta", texto: "No: usa la 2.3.0, y la última es la 2.5.1." }
  ];
  var VISIBLES_REACT = [0, 1, 2, 3, 4, 8];
  var FASE_REACT = [null, null, "pensamiento", "accion", "observacion", "todo"];
  var PIE_REACT = [
    "ReAct intercala razonar y actuar. Lo vemos con el asistente de dependencias de FotoNube.",
    "El pedido llega al agente.",
    "Un razonamiento corto: qué necesita saber.",
    "Una acción: el nombre de una herramienta y su argumento.",
    "La observación: lo que devolvió la herramienta.",
    "El ciclo se repite hasta que el agente puede responder."
  ];
  function PensarActuarObservar({ paso = 0, final, quieto }) {
    useFuentes();
    const id = useIdSvg("punta-react");
    const p = final ? 5 : paso;
    const n = VISIBLES_REACT[p];
    const fase = FASE_REACT[p];
    const T = nodo(220, 52, 210, 62, "pildora");
    const A = nodo(342, 232, 176, 62, "pildora");
    const O = nodo(98, 232, 188, 62, "pildora");
    const cls = (f) => fase === f || fase === "todo" ? "acento nodo-encendido" : "";
    const giro = caminoFlecha(O, T, -36);
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo react" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama react-ciclo", viewBox: "0 0 440 290", role: "img", "aria-label": "El ciclo de ReAct: pensamiento, acción y observación" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement(Flecha, { de: T, a: A, curva: -36, idPunta: id, clase: fase === "accion" || fase === "todo" ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: A, a: O, curva: -36, idPunta: id, clase: fase === "observacion" || fase === "todo" ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: O, a: T, curva: -36, idPunta: id, clase: fase === "todo" ? "flecha-encendida" : "" }), fase === "todo" ? /* @__PURE__ */ React.createElement(Particulas, { d: giro.d, n: 1, c: "var(--acento)", dur: 2.4, r: 5, quieto }) : null, /* @__PURE__ */ React.createElement(Nodo, { n: T, titulo: "Pensamiento", px: 20, clase: cls("pensamiento") }), /* @__PURE__ */ React.createElement(Nodo, { n: A, titulo: "Acción", px: 20, clase: cls("accion") }), /* @__PURE__ */ React.createElement(Nodo, { n: O, titulo: "Observación", px: 19, clase: cls("observacion") })), /* @__PURE__ */ React.createElement("ol", { className: "react-traza", "aria-live": "polite" }, LINEAS_REACT.map((l, i) => /* @__PURE__ */ React.createElement("li", { key: i, className: `rt-${l.tipo} ${ver(i < n)}` }, /* @__PURE__ */ React.createElement("span", { className: "rt-rotulo" }, l.rotulo), l.tipo === "accion" ? /* @__PURE__ */ React.createElement("code", null, l.texto) : /* @__PURE__ */ React.createElement("span", null, l.texto)))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_REACT, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Pensamientos ilustrativos" })));
  }
  var PIEZAS = [
    { titulo: "El modelo", capa: "Capa 1 · sesión 2", c: "var(--t1)" },
    { titulo: "Las instrucciones", capa: "Capa 2 · sesión 3", c: "var(--t2)" },
    { titulo: "Las herramientas", capa: "Capa 4 · sesión 5", c: "var(--t4)" },
    { titulo: "La memoria y el contexto", capa: "Capa 5 · sesión 6", c: "var(--t5)" },
    { titulo: "El ciclo de ejecución", capa: "Capa 3 · esta sesión", c: "var(--t3)" }
  ];
  function ArmarAgente({ paso = 0, final }) {
    const p = final ? 5 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo armar-agente" }, /* @__PURE__ */ React.createElement("div", { className: "escena3d capas3d-envoltura", "aria-label": "Las cinco piezas de un agente, apiladas" }, /* @__PURE__ */ React.createElement("div", { className: "capas3d agente3d" }, PIEZAS.map((pz, i) => /* @__PURE__ */ React.createElement("div", { key: pz.titulo, className: `capa ${i < p ? "llegada" : "por-llegar"}`, style: { "--i": i, "--c": pz.c } })))), /* @__PURE__ */ React.createElement("ol", { className: "piezas-agente" }, PIEZAS.map((pz, i) => /* @__PURE__ */ React.createElement("li", { key: pz.titulo, className: `${ver(i < p)} ${i === p - 1 && !final ? "nueva" : ""}`, style: { "--c": pz.c } }, /* @__PURE__ */ React.createElement("b", null, pz.titulo), /* @__PURE__ */ React.createElement("small", null, pz.capa)))), /* @__PURE__ */ React.createElement(
      Pie,
      {
        textos: [
          "Un agente se arma con cinco piezas. Cada una es una capa de tu proyecto.",
          "El modelo: el LLM que eligió tu grupo en la capa 1.",
          "Las instrucciones: el prompt de sistema y el esquema de la capa 2.",
          "Las herramientas: lo que el agente puede hacer. Se diseñan en la sesión 5.",
          "La memoria y el contexto: lo que sabe en cada paso. Es la sesión 6.",
          "El ciclo de ejecución: repite «decidir y actuar» hasta terminar. Es la capa de hoy."
        ],
        paso: p
      }
    ));
  }
  var LINEAS_AGENTE = [
    { codigo: "agente = create_agent(", pieza: null },
    { codigo: '    model="anthropic:claude-haiku-5-5",', pieza: 0, nota: "el modelo · capa 1" },
    { codigo: "    system_prompt=INSTRUCCIONES,", pieza: 1, nota: "las instrucciones · capa 2" },
    { codigo: "    tools=[version_instalada, ultima_version],", pieza: 2, nota: "las herramientas · capa 4" },
    { codigo: "    checkpointer=InMemorySaver(),", pieza: 3, nota: "la memoria · capa 5" },
    { codigo: ")", pieza: 4, nota: "el ciclo lo arma create_agent · capa 3" }
  ];
  function resaltarPython(linea) {
    const partes = [];
    const re = /("[^"]*")|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?=\()|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?==)|([^"A-Za-z_]+|[A-Za-z_][A-Za-z_0-9]*)/g;
    let m;
    let i = 0;
    while (m = re.exec(linea)) {
      if (m[1]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: "c-texto" }, m[1]));
      else if (m[2]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: "c-funcion" }, m[2]));
      else if (m[3]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: "c-clave" }, m[3]));
      else partes.push(/* @__PURE__ */ React.createElement("span", { key: i++ }, m[4]));
    }
    return partes;
  }
  function CodigoAgente({ paso = 0, final }) {
    const p = final ? 5 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo codigo-agente" }, /* @__PURE__ */ React.createElement("pre", { className: "lp-codigo", "aria-label": "El código de un agente en seis líneas" }, LINEAS_AGENTE.map((l, i) => {
      const activa = l.pieza !== null && l.pieza === p - 1 && !final;
      const vista = l.pieza !== null && (final || l.pieza < p);
      return /* @__PURE__ */ React.createElement("div", { key: i, className: `lp-linea ${activa ? "activa" : ""} ${p > 0 && !final ? "atenuable" : ""} ${vista ? "vista" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "lp-numero" }, i + 1), /* @__PURE__ */ React.createElement("span", { className: "lp-texto" }, resaltarPython(l.codigo)), l.nota ? /* @__PURE__ */ React.createElement("span", { className: `ca-nota ${ver(vista)}`, style: { "--c": PIEZAS[l.pieza].c } }, l.nota) : null);
    })));
  }
  function GrafoAgente({ paso = 0, final, resaltar = "", compacto = false }) {
    useFuentes();
    const id = useIdSvg("punta-grafo");
    const p = final ? 1 : paso;
    const I = nodo(300, 46, 150, 54, "pildora");
    const M = nodo(300, 170, 170, 74);
    const T = nodo(580, 300, 170, 74);
    const F = nodo(300, 420, 150, 54, "pildora");
    const k = compacto ? 1.3 : 1;
    const luz = (x) => resaltar.split(",").includes(x) ? "acento nodo-encendido" : "";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama grafo-agente", viewBox: compacto ? "120 0 640 470" : "0 0 880 470", role: "img", "aria-label": "El grafo de create_agent: inicio, model, tools y fin" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement(Flecha, { de: I, a: M, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: M, a: T, curva: -40, punteada: true, rotulo: "pidió herramientas", pxRotulo: k * 15, idPunta: id, clase: p >= 1 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: T, a: M, curva: -40, punteada: true, rotulo: "resultado", pxRotulo: k * 15, idPunta: id, clase: p >= 1 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: M, a: F, punteada: true, rotulo: "no pidió", pxRotulo: k * 15, idPunta: id, clase: p >= 1 ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: I, titulo: "__start__", px: k * 17, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" }), /* @__PURE__ */ React.createElement(Nodo, { n: M, titulo: "model", sub: "llama al modelo", px: k * 22, pxSub: k * 14, clase: luz("model"), familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: T, titulo: "tools", sub: "corre las herramientas", px: k * 22, pxSub: k * 14, clase: luz("tools"), familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: F, titulo: "__end__", px: k * 17, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" })));
  }
  var ROL = {
    usuario: { rotulo: "Usuario", clase: "rol-usuario" },
    modelo: { rotulo: "Modelo", clase: "rol-modelo" },
    herramienta: { rotulo: "Herramienta", clase: "rol-herramienta" },
    limite: { rotulo: "Límite", clase: "rol-limite" }
  };
  var contarPasos = (ms) => ms.filter((m) => m.nodo === "model" || m.nodo === "tools").filter((m, i, arr) => i === 0 || m.nodo === "model" || arr[i - 1].nodo !== m.nodo).length;
  function MensajeTraza({ m, nuevo }) {
    const r = m.nodo === "middleware" ? ROL.limite : ROL[m.tipo] || ROL.modelo;
    const llamadas = m.llamadas && m.llamadas.length ? m.llamadas : null;
    return /* @__PURE__ */ React.createElement("li", { className: `tz-mensaje ${r.clase} ${nuevo ? "nuevo" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "tz-rol" }, r.rotulo, m.tipo === "herramienta" ? /* @__PURE__ */ React.createElement("em", null, m.herramienta) : null, m.estado === "error" ? /* @__PURE__ */ React.createElement("em", { className: "tz-error" }, "error") : null), llamadas ? /* @__PURE__ */ React.createElement("span", { className: "tz-llamada" }, "pide: ", llamadas.map((c) => /* @__PURE__ */ React.createElement("code", { key: c.nombre }, `${c.nombre}(${Object.values(c.args).map((v) => `"${v}"`).join(", ")})`))) : /* @__PURE__ */ React.createElement("span", { className: "tz-texto" }, m.texto));
  }
  function TrazaPasoAPaso({ paso = 0, final, traza = "dos_herramientas" }) {
    useFuentes();
    const t = TRAZAS[traza];
    const despues = t.mensajes.slice(1);
    const p = final ? despues.length : Math.min(paso, despues.length);
    const vistos = [t.mensajes[0], ...despues.slice(0, p)];
    const ultimo = p > 0 ? despues[p - 1] : null;
    const pasos = contarPasos(despues.slice(0, p));
    const llamadasHerr = despues.slice(0, p).filter((m) => m.tipo === "herramienta").length;
    const modelos = despues.slice(0, p).filter((m) => m.tipo === "modelo" && m.nodo === "model");
    const entrada = modelos.reduce((s, m) => s + (m.tokens_entrada || 0), 0);
    const salida = modelos.reduce((s, m) => s + (m.tokens_salida || 0), 0);
    const tokUltima = modelos.length ? modelos[modelos.length - 1].tokens_entrada : null;
    const costoAcum = (entrada * agente_s4_default.precios_usd_millon.entrada + salida * agente_s4_default.precios_usd_millon.salida) / 1e6;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo traza-paso" }, /* @__PURE__ */ React.createElement("ol", { className: "tz-lista", "aria-live": "polite" }, vistos.map((m, i) => /* @__PURE__ */ React.createElement(MensajeTraza, { key: i, m, nuevo: i === vistos.length - 1 && i > 0 && !final }))), /* @__PURE__ */ React.createElement("div", { className: "tz-lado" }, /* @__PURE__ */ React.createElement(GrafoAgente, { resaltar: ultimo ? ultimo.nodo : "", compacto: true }), /* @__PURE__ */ React.createElement("div", { className: "tz-contadores" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, pasos), /* @__PURE__ */ React.createElement("span", null, "pasos")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, llamadasHerr), /* @__PURE__ */ React.createElement("span", null, "llamadas a herramientas")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, tokUltima === null ? "—" : miles(tokUltima)), /* @__PURE__ */ React.createElement("span", null, "tokens de entrada de la última llamada")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, usd(costoAcum, 6)), /* @__PURE__ */ React.createElement("span", null, "costo acumulado")))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, p === 0 ? "La traza empieza con el pedido del usuario. Cada clic agrega un mensaje." : ultimo.tipo === "herramienta" ? "El nodo tools corrió la herramienta y devolvió su resultado." : ultimo.llamadas && ultimo.llamadas.length ? "El nodo model llamó al modelo. El modelo pidió una herramienta." : "El modelo respondió sin pedir herramientas: el agente termina."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: `${marcaTraza(t)} · tokens con o200k_base` })));
  }
  function TokensPorPaso({ paso = 0, final }) {
    const t = TRAZAS.dos_herramientas;
    const llamadas = t.mensajes.filter((m) => m.tipo === "modelo" && m.nodo === "model");
    const p = final ? llamadas.length : paso;
    const max = Math.max(...llamadas.map((m) => m.tokens_entrada));
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo tokens-paso" }, /* @__PURE__ */ React.createElement("div", { className: "tp-barras" }, llamadas.map((m, i) => {
      const fijo = TOKENS_FIJOS;
      const conv = m.tokens_entrada - fijo;
      return /* @__PURE__ */ React.createElement("div", { key: i, className: `tp-fila ${ver(i < p)}` }, /* @__PURE__ */ React.createElement("span", { className: "tp-rotulo" }, "Llamada ", i + 1), /* @__PURE__ */ React.createElement("div", { className: "tp-pista" }, /* @__PURE__ */ React.createElement("div", { className: "tp-fijo", style: { width: `${fijo / max * 100}%` }, title: "instrucciones y herramientas" }), /* @__PURE__ */ React.createElement("div", { className: "tp-conv", style: { width: `${conv / max * 100}%` }, title: "la conversación" })), /* @__PURE__ */ React.createElement("b", null, miles(m.tokens_entrada)));
    })), /* @__PURE__ */ React.createElement("div", { className: "tp-leyenda" }, /* @__PURE__ */ React.createElement("span", { className: "l-fijo" }, "Instrucciones y herramientas: ", TOKENS_FIJOS, " tokens en cada llamada"), /* @__PURE__ */ React.createElement("span", { className: "l-conv" }, "La conversación: crece en cada paso")), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "Lo vimos en el bloque 3.2: la API no recuerda, y el agente reenvía toda la traza en cada llamada."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: `${marcaTraza(t)} · tokens con o200k_base` })));
  }
  var COLUMNAS = [
    { traza: "sin_herramientas", titulo: "Sin herramientas", resultado: "Responde en un paso", clase: "exito" },
    { traza: "herramienta_falla", titulo: "Una herramienta falla", resultado: "Informa el error", clase: "aviso" },
    { traza: "bucle", titulo: "Un bucle", resultado: "El límite lo detiene", clase: "alerta" }
  ];
  function TresTrazas({ paso = 0, final }) {
    const p = final ? 6 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo tres-trazas" }, COLUMNAS.map((col, k) => {
      const t = TRAZAS[col.traza];
      const visible = p >= 2 * k + 1;
      const cierre = p >= 2 * k + 2;
      const mensajes = t.mensajes;
      return /* @__PURE__ */ React.createElement("div", { key: col.traza, className: `tt-columna ${ver(visible)}` }, /* @__PURE__ */ React.createElement("h3", null, col.titulo), /* @__PURE__ */ React.createElement("ol", { className: "tz-lista mini" }, mensajes.map((m, i) => /* @__PURE__ */ React.createElement(MensajeTraza, { key: i, m }))), /* @__PURE__ */ React.createElement("div", { className: `tt-resultado ${col.clase} ${ver(cierre)}` }, /* @__PURE__ */ React.createElement("b", null, col.resultado), /* @__PURE__ */ React.createElement("span", null, t.pasos, " ", t.pasos === 1 ? "paso" : "pasos", " · ", t.llamadas_modelo, " ", t.llamadas_modelo === 1 ? "llamada" : "llamadas", " al modelo")));
    }), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas tt-pie" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "El error vuelve al modelo gracias a ToolErrorMiddleware. El bucle lo detiene ModelCallLimitMiddleware."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Trazas simuladas · mensajes de error reales" })));
  }
  var ROTULO_BUCLE = { 1: { dx: 12, dy: -50, ancla: "start" }, 5: { dx: 14, dy: 22, ancla: "start" }, 20: { dx: -14, dy: -4, ancla: "end" } };
  function CostoBucle({ paso = 0, final }) {
    useFuentes();
    const B = cuentas_s4_default.bucle;
    const p = final ? 4 : paso;
    const puntos = B.hasta_20;
    const W = 740;
    const H = 290;
    const x0 = 120;
    const y0 = 34;
    const maxC = puntos[puntos.length - 1].costo_acumulado_usd * 1.08;
    const X = (n) => x0 + (n - 1) / 19 * W;
    const Y = (c) => y0 + H - c / maxC * H;
    const hasta = p >= 3 ? 20 : p >= 2 ? 5 : p >= 1 ? 1 : 0;
    const tramo = puntos.filter((q) => q.vueltas <= hasta);
    const d = tramo.map((q, i) => `${i ? "L" : "M"}${X(q.vueltas)} ${Y(q.costo_acumulado_usd)}`).join(" ");
    const marcas = [1, 5, 20].filter((n) => n <= hasta);
    const L = B.limite_create_agent;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo costo-bucle" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 900 400", role: "img", "aria-label": "El costo acumulado de un bucle, de 1 a 20 vueltas" }, /* @__PURE__ */ React.createElement("line", { x1: x0, y1: y0 + H, x2: x0 + W, y2: y0 + H, className: "eje" }), /* @__PURE__ */ React.createElement("line", { x1: x0, y1: y0, x2: x0, y2: y0 + H, className: "eje" }), [1, 5, 10, 15, 20].map((n) => /* @__PURE__ */ React.createElement("text", { key: n, x: X(n), y: y0 + H + 24, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, n)), /* @__PURE__ */ React.createElement("text", { x: x0 + W / 2, y: y0 + H + 54, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: "t-suave" }, "vueltas del bucle"), [0, 5e-4, 1e-3].map((c) => /* @__PURE__ */ React.createElement("text", { key: c, x: x0 - 12, y: Y(c), textAnchor: "end", dominantBaseline: "central", fontSize: 14, className: "t-suave" }, c === 0 ? "0" : c.toFixed(4))), /* @__PURE__ */ React.createElement("text", { x: 22, y: y0 + H / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-suave", transform: `rotate(-90 22 ${y0 + H / 2})` }, "USD acumulados"), d ? /* @__PURE__ */ React.createElement("path", { d, className: "linea-costo", fill: "none" }) : null, marcas.map((n) => {
      const q = puntos[n - 1];
      return /* @__PURE__ */ React.createElement("g", { key: n }, /* @__PURE__ */ React.createElement("circle", { cx: X(n), cy: Y(q.costo_acumulado_usd), r: 7, className: "punto-costo" }), /* @__PURE__ */ React.createElement("text", { x: X(n) + ROTULO_BUCLE[n].dx, y: Y(q.costo_acumulado_usd) + ROTULO_BUCLE[n].dy, textAnchor: ROTULO_BUCLE[n].ancla, dominantBaseline: "central", fontSize: 16, fontWeight: 700, className: "t-acento" }, usd(q.costo_acumulado_usd, 6)));
    })), /* @__PURE__ */ React.createElement("div", { className: `cb-llamado tarjeta alerta ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("b", null, "Sin límite propio, create_agent se detiene a los ", miles(L.pasos), " pasos."), /* @__PURE__ */ React.createElement("span", null, "Son unas ", miles(L.vueltas), " vueltas. La última llamada lleva ", miles(L.tokens_entrada_ultima), " tokens, y la cuenta da unos", " ", /* @__PURE__ */ React.createElement("b", null, "USD ", L.costo_acumulado_usd.toFixed(0)), ".")), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "Cada vuelta reenvía la traza: ", B.tokens_por_vuelta, " tokens más que la anterior."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Cuenta, no corrida · o200k_base · precios del Anexo G.1" })));
  }
  function DemoLimite() {
    const B = cuentas_s4_default.bucle;
    const [limite, setLimite] = useState2(3);
    const cambiar = (d, e) => {
      setLimite((v) => Math.max(1, Math.min(20, v + d)));
      if (e && e.currentTarget) e.currentTarget.blur();
    };
    const q = B.hasta_20[limite - 1];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo demo-limite" }, /* @__PURE__ */ React.createElement("div", { className: "dl-control" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => cambiar(-1, e), "aria-label": "Bajar el límite" }, "−"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", null, "run_limit"), /* @__PURE__ */ React.createElement("b", null, limite)), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => cambiar(1, e), "aria-label": "Subir el límite" }, "+")), /* @__PURE__ */ React.createElement("div", { className: "dl-vueltas" }, Array.from({ length: limite }, (_, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "dl-vuelta", title: `Vuelta ${i + 1}` }, i + 1)), /* @__PURE__ */ React.createElement("span", { className: "dl-alto" }, "Model call limits exceeded: run limit (", limite, "/", limite, ")")), /* @__PURE__ */ React.createElement("div", { className: "dl-cifras" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, limite), /* @__PURE__ */ React.createElement("span", null, "llamadas al modelo")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, miles(q.tokens_entrada_ultima)), /* @__PURE__ */ React.createElement("span", null, "tokens de la última llamada")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, usd(q.costo_acumulado_usd, 6)), /* @__PURE__ */ React.createElement("span", null, "costo acumulado"))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "El mensaje del límite es real. El costo es una cuenta con los tokens de la traza en bucle."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Cuenta, no corrida" })));
  }

  // src/espectro.jsx
  var { useState: useState3 } = React;
  var FORMAS = triaje_s4_default.tres_formas_r01;
  var veces = (a, b) => (a / b).toFixed(1);
  var PIE_FORMAS = [
    "La misma tarea: el triaje del reporte R-01 de FotoNube. La resolvemos de tres formas.",
    "El LLM directo: una sola llamada, como la capa 2. No hay ruta que elegir.",
    "El flujo: pasos fijos. Después de clasificar, el código elige la ruta.",
    "El agente: el ciclo del bloque 4.1. El modelo elige cada paso.",
    "Quién decide la ruta: nadie en el LLM directo, el código en el flujo y el modelo en el agente.",
    "Más autonomía, más pasos y más costo. Los contadores salen de una corrida simulada."
  ];
  function Contadores({ forma, visible }) {
    const f = FORMAS[forma];
    return /* @__PURE__ */ React.createElement("div", { className: `tf-contador ${ver(visible)}` }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, f.pasos), /* @__PURE__ */ React.createElement("span", null, f.pasos === 1 ? "paso" : "pasos")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, f.llamadas_modelo), /* @__PURE__ */ React.createElement("span", null, f.llamadas_modelo === 1 ? "llamada al modelo" : "llamadas al modelo")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, usd(f.costo_usd, 6)), /* @__PURE__ */ React.createElement("span", null, "costo")));
  }
  function TresFormas({ paso = 0, final, quieto }) {
    useFuentes();
    const id = useIdSvg("punta-formas");
    const p = final ? 5 : paso;
    const decide = p >= 4;
    const D = {
      reporte: nodo(185, 60, 150, 50, "pildora"),
      modelo: nodo(185, 190, 190, 76),
      respuesta: nodo(185, 320, 170, 50, "pildora")
    };
    const F = {
      reporte: nodo(585, 60, 140, 50, "pildora"),
      clasificar: nodo(585, 160, 170, 64),
      buscar: nodo(705, 262, 150, 60),
      responder: nodo(585, 345, 170, 60)
    };
    const A = {
      reporte: nodo(980, 60, 140, 50, "pildora"),
      modelo: nodo(940, 180, 160, 72),
      herramientas: nodo(1100, 290, 170, 62),
      respuesta: nodo(940, 350, 150, 50, "pildora")
    };
    const bucle = caminoFlecha(A.herramientas, A.modelo, -34);
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo tres-formas" }, /* @__PURE__ */ React.createElement("p", { className: "tf-caso" }, /* @__PURE__ */ React.createElement("b", null, "R-01"), " «Desde ayer la app se cierra cada vez que subo una foto desde la galería…»"), /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1200 420", role: "img", "aria-label": "La misma tarea resuelta de tres formas: LLM directo, flujo y agente" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, /* @__PURE__ */ React.createElement("text", { x: 185, y: 14, textAnchor: "middle", dominantBaseline: "central", fontSize: 20, fontWeight: 700, className: "t-titulo" }, "LLM directo"), /* @__PURE__ */ React.createElement(Flecha, { de: D.reporte, a: D.modelo, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: D.modelo, a: D.respuesta, idPunta: id }), /* @__PURE__ */ React.createElement(Nodo, { n: D.reporte, titulo: "Reporte", px: 18 }), /* @__PURE__ */ React.createElement(Nodo, { n: D.modelo, titulo: "Modelo", sub: "una sola llamada", px: 21, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: D.respuesta, titulo: "Respuesta", px: 18 }), /* @__PURE__ */ React.createElement("g", { className: ver(decide) }, /* @__PURE__ */ React.createElement(Chip, { x: 185, y: 398, texto: "sin ruta que elegir", px: 15, clase: "chip-tenue" }))), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 2) }, /* @__PURE__ */ React.createElement("text", { x: 600, y: 14, textAnchor: "middle", dominantBaseline: "central", fontSize: 20, fontWeight: 700, className: "t-titulo" }, "Flujo"), /* @__PURE__ */ React.createElement(Flecha, { de: F.reporte, a: F.clasificar, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: F.clasificar, a: F.buscar, punteada: true, idPunta: id, clase: decide ? "flecha-encendida-2" : "", rotulo: "fallo", pxRotulo: 14 }), /* @__PURE__ */ React.createElement(Flecha, { de: F.clasificar, a: F.responder, punteada: true, idPunta: id, clase: decide ? "flecha-encendida-2" : "", rotulo: "otra", pxRotulo: 14, desplazar: { x: -34, y: -8 } }), /* @__PURE__ */ React.createElement(Flecha, { de: F.buscar, a: F.responder, idPunta: id }), /* @__PURE__ */ React.createElement(Nodo, { n: F.reporte, titulo: "Reporte", px: 18 }), /* @__PURE__ */ React.createElement(Nodo, { n: F.clasificar, titulo: "Clasificar", sub: "usa el LLM", px: 20, pxSub: 14, clase: decide ? "acento-2 nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: F.buscar, titulo: "Buscar", sub: "código", px: 19, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: F.responder, titulo: "Responder", sub: "usa el LLM", px: 19, pxSub: 14 }), /* @__PURE__ */ React.createElement("g", { className: ver(decide) }, /* @__PURE__ */ React.createElement(Chip, { x: 585, y: 398, texto: "decide el código", px: 15, clase: "chip-acento-2" }))), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 3) }, /* @__PURE__ */ React.createElement("text", { x: 1015, y: 14, textAnchor: "middle", dominantBaseline: "central", fontSize: 20, fontWeight: 700, className: "t-titulo" }, "Agente"), /* @__PURE__ */ React.createElement(Flecha, { de: A.reporte, a: A.modelo, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: A.modelo, a: A.herramientas, curva: -34, idPunta: id, clase: decide ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: A.herramientas, a: A.modelo, curva: -34, idPunta: id, clase: decide ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: A.modelo, a: A.respuesta, idPunta: id, clase: decide ? "flecha-encendida" : "" }), p >= 3 ? /* @__PURE__ */ React.createElement(Particulas, { d: bucle.d, n: 2, c: "var(--acento)", dur: 2.8, r: 5, quieto }) : null, /* @__PURE__ */ React.createElement(Nodo, { n: A.reporte, titulo: "Reporte", px: 18 }), /* @__PURE__ */ React.createElement(Nodo, { n: A.modelo, titulo: "Modelo", sub: "elige el paso", px: 20, pxSub: 14, clase: decide ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: A.herramientas, titulo: "Herramientas", sub: "buscar y asignar", px: 18, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: A.respuesta, titulo: "Respuesta", px: 18 }), /* @__PURE__ */ React.createElement("g", { className: ver(decide) }, /* @__PURE__ */ React.createElement(Chip, { x: 1015, y: 398, texto: "decide el modelo", px: 15, clase: "chip-acento" })))), /* @__PURE__ */ React.createElement("div", { className: "tf-contadores" }, /* @__PURE__ */ React.createElement(Contadores, { forma: "llm_directo", visible: p >= 5 }), /* @__PURE__ */ React.createElement(Contadores, { forma: "flujo", visible: p >= 5 }), /* @__PURE__ */ React.createElement(Contadores, { forma: "agente", visible: p >= 5 })), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_FORMAS, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Simulado · o200k_base" })));
  }
  function nodosFlujo(x0 = 0, y0 = 0, s = 1) {
    return {
      inicio: nodo(x0 + 300 * s, y0 + 36 * s, 130 * s, 44 * s, "pildora"),
      clasificar: nodo(x0 + 300 * s, y0 + 134 * s, 180 * s, 62 * s),
      buscar: nodo(x0 + 478 * s, y0 + 238 * s, 160 * s, 62 * s),
      responder: nodo(x0 + 300 * s, y0 + 336 * s, 180 * s, 62 * s),
      fin: nodo(x0 + 300 * s, y0 + 430 * s, 130 * s, 44 * s, "pildora")
    };
  }
  function GrafoFlujo({ N, id, s = 1, visibles = {}, luz = {}, subs = true, rotulos = true }) {
    const v = (k) => visibles[k] !== false;
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("g", { className: ver(v("inicio")) }, /* @__PURE__ */ React.createElement(Flecha, { de: N.inicio, a: N.clasificar, idPunta: id, clase: luz.inicio ? "flecha-encendida" : "" })), /* @__PURE__ */ React.createElement("g", { className: ver(v("condicional")) }, /* @__PURE__ */ React.createElement(
      Flecha,
      {
        de: N.clasificar,
        a: N.buscar,
        punteada: true,
        idPunta: id,
        pxRotulo: 14 * s,
        rotulo: rotulos ? "fallo de la app" : null,
        clase: luz.condicional ? "flecha-encendida-2" : "",
        desplazar: { x: 26 * s, y: -10 * s }
      }
    ), /* @__PURE__ */ React.createElement(
      Flecha,
      {
        de: N.clasificar,
        a: N.responder,
        punteada: true,
        idPunta: id,
        pxRotulo: 14 * s,
        rotulo: rotulos ? "otra categoría" : null,
        clase: luz.condicional ? "flecha-encendida-2" : ""
      }
    )), /* @__PURE__ */ React.createElement("g", { className: ver(v("buscar_responder")) }, /* @__PURE__ */ React.createElement(Flecha, { de: N.buscar, a: N.responder, idPunta: id, clase: luz.fijas ? "flecha-encendida" : "" })), /* @__PURE__ */ React.createElement("g", { className: ver(v("fin")) }, /* @__PURE__ */ React.createElement(Flecha, { de: N.responder, a: N.fin, idPunta: id, clase: luz.fijas ? "flecha-encendida" : "" })), /* @__PURE__ */ React.createElement("g", { className: ver(v("inicio")) }, /* @__PURE__ */ React.createElement(Nodo, { n: N.inicio, titulo: "START", px: 16 * s, familia: "Inter", pesoTitulo: 600, clase: luz.inicio || luz.extremos ? "acento nodo-encendido" : "nodo-tenue" })), /* @__PURE__ */ React.createElement("g", { className: ver(v("nodos")) }, /* @__PURE__ */ React.createElement(Nodo, { n: N.clasificar, titulo: "clasificar", sub: subs ? "usa el LLM" : null, px: 19 * s, pxSub: 13 * s, familia: "Inter", clase: luz.nodos || luz.clasificar ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: N.buscar, titulo: "buscar", sub: subs ? "código" : null, px: 19 * s, pxSub: 13 * s, familia: "Inter", clase: luz.nodos ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: N.responder, titulo: "responder", sub: subs ? "usa el LLM" : null, px: 19 * s, pxSub: 13 * s, familia: "Inter", clase: luz.nodos ? "acento nodo-encendido" : "" })), /* @__PURE__ */ React.createElement("g", { className: ver(v("fin")) }, /* @__PURE__ */ React.createElement(Nodo, { n: N.fin, titulo: "END", px: 16 * s, familia: "Inter", pesoTitulo: 600, clase: luz.extremos ? "acento nodo-encendido" : "nodo-tenue" })));
  }
  var PIEZAS_GRAFO = ["El estado", "Los nodos", "Las aristas", "La arista condicional", "START y END"];
  var PIE_CONSTRUIR = [
    "Armamos el flujo del triaje como un grafo de LangGraph. Empieza vacío.",
    "El estado: lo que el grafo recuerda entre pasos. Cada nodo lo lee y lo actualiza.",
    "Los nodos: tres funciones. Clasificar y responder usan el LLM; buscar es código.",
    "Una arista: el grafo empieza en clasificar. START marca el inicio.",
    "Una arista condicional: una función elige la ruta. Si es un fallo de la app, sigue buscar.",
    "Otra arista fija: de buscar a responder.",
    "END marca el fin. Es el mismo grafo que dibuja draw_mermaid()."
  ];
  var PIEZA_DEL_PASO = [-1, 0, 1, 2, 3, 2, 4];
  function ConstruirGrafo({ paso = 0, final }) {
    useFuentes();
    const id = useIdSvg("punta-construir");
    const p = final ? 6 : paso;
    const N = nodosFlujo(340, 4, 1);
    const visibles = { inicio: p >= 3, nodos: p >= 2, condicional: p >= 4, buscar_responder: p >= 5, fin: p >= 6 };
    const luz = final ? {} : { nodos: p === 2, inicio: p === 3, condicional: p === 4, fijas: p === 5, extremos: p === 6 };
    const campos = ["reporte", "categoria", "problema", "respuesta"];
    const pieza = final ? -1 : PIEZA_DEL_PASO[p];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo construir-grafo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 900 470", role: "img", "aria-label": "El flujo del triaje armado como grafo: estado, nodos, aristas, arista condicional, START y END" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("rect", { x: 330, y: 0, width: 560, height: 466, rx: 18, className: "lienzo-grafo" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, /* @__PURE__ */ React.createElement("g", { className: `nodo ${p === 1 && !final ? "acento nodo-encendido" : "acento-2"}` }, /* @__PURE__ */ React.createElement("rect", { x: 20, y: 60, width: 270, height: 250, rx: 16 })), /* @__PURE__ */ React.createElement("text", { x: 155, y: 96, textAnchor: "middle", dominantBaseline: "central", fontSize: 21, fontWeight: 700, className: "t-titulo" }, "Estado: Triaje"), campos.map((c, i) => /* @__PURE__ */ React.createElement("g", { key: c }, /* @__PURE__ */ React.createElement("rect", { x: 48, y: 128 + i * 44, width: 214, height: 34, rx: 8, className: "campo-estado" }), /* @__PURE__ */ React.createElement("text", { x: 155, y: 145 + i * 44, textAnchor: "middle", dominantBaseline: "central", fontSize: 17, className: "t-codigo" }, c)))), /* @__PURE__ */ React.createElement(GrafoFlujo, { N, id, visibles, luz })), /* @__PURE__ */ React.createElement("ol", { className: "piezas-grafo", "aria-label": "Las piezas de un grafo" }, PIEZAS_GRAFO.map((t, i) => /* @__PURE__ */ React.createElement("li", { key: t, className: `${i === pieza ? "activa" : ""} ${final || PIEZA_DEL_PASO.slice(0, p + 1).includes(i) ? "vista" : ""}` }, t))), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_CONSTRUIR, paso: p }));
  }
  var LINEAS_GRAFO = triaje_s4_default.programa;
  var PASOS_GRAFO = [
    { lineas: [], concepto: "", texto: "Un grafo de 12 líneas: el flujo del triaje. Lo leemos por partes, sin escribir código." },
    { lineas: [1], concepto: "El estado", texto: "Crea un grafo vacío. Triaje es su estado: el reporte, la categoría, el problema y la respuesta." },
    { lineas: [2, 3, 4], concepto: "Los nodos", texto: "Agrega tres nodos. Cada uno tiene un nombre y la función que corre." },
    { lineas: [5], concepto: "Una arista", texto: "Una arista fija: desde START, el grafo siempre empieza en clasificar." },
    { lineas: [6, 7], concepto: "La función de ruta", texto: "Una función que lee el estado. Devuelve «buscar» si es un fallo de la app. Si no, «responder»." },
    { lineas: [8], concepto: "La arista condicional", texto: "Después de clasificar, la función ruta elige el nodo siguiente. Aquí decide el código." },
    { lineas: [9, 10], concepto: "Las aristas fijas", texto: "De buscar se pasa a responder. De responder, al final: END." },
    { lineas: [11, 12], concepto: "Compilar y correr", texto: "compile() arma el grafo. invoke() lo corre con un reporte y devuelve el estado final." }
  ];
  var PALABRAS = /* @__PURE__ */ new Set(["def", "return", "if", "else", "for", "in"]);
  function resaltarGrafo(linea) {
    const partes = [];
    const re = /("[^"]*")|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?=\()|(\b[A-Za-z_][A-Za-z_0-9]*\b)|([^"A-Za-z_]+)/g;
    let m;
    let i = 0;
    while (m = re.exec(linea)) {
      if (m[1]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: "c-texto" }, m[1]));
      else if (m[2]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: "c-funcion" }, m[2]));
      else if (m[3]) partes.push(/* @__PURE__ */ React.createElement("span", { key: i++, className: PALABRAS.has(m[3]) ? "c-clave" : m[3] === "START" || m[3] === "END" ? "c-constante" : "" }, m[3]));
      else partes.push(/* @__PURE__ */ React.createElement("span", { key: i++ }, m[4]));
    }
    return partes;
  }
  function luzDeLectura(p) {
    switch (p) {
      case 1:
        return { visibles: { inicio: false, nodos: false, condicional: false, buscar_responder: false, fin: false }, luz: {}, estado: true };
      case 2:
        return { visibles: { inicio: false, condicional: false, buscar_responder: false, fin: false }, luz: { nodos: true } };
      case 3:
        return { visibles: { condicional: false, buscar_responder: false, fin: false }, luz: { inicio: true } };
      case 4:
        return { visibles: { condicional: false, buscar_responder: false, fin: false }, luz: { clasificar: true }, ruta: true };
      case 5:
        return { visibles: { buscar_responder: false, fin: false }, luz: { condicional: true }, ruta: true };
      case 6:
        return { visibles: {}, luz: { fijas: true, extremos: true } };
      case 7:
        return { visibles: {}, luz: { inicio: true, condicional: true, fijas: true }, recorrido: true };
      default:
        return { visibles: {}, luz: {} };
    }
  }
  function LeerGrafo({ paso = 0, final }) {
    useFuentes();
    const id = useIdSvg("punta-leer");
    const p = final ? 0 : paso;
    const actual = PASOS_GRAFO[Math.min(p, PASOS_GRAFO.length - 1)];
    const L = final ? { visibles: {}, luz: {} } : luzDeLectura(p);
    const N = nodosFlujo(-120, 20, 0.86);
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: `leer-grafo ${p >= 1 ? "leyendo" : ""} ${final ? "final" : ""}` }, /* @__PURE__ */ React.createElement("pre", { className: "lp-codigo", "aria-label": "Un grafo de LangGraph en 12 líneas de Python" }, LINEAS_GRAFO.map((l, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: `lp-linea ${actual.lineas.includes(i + 1) ? "activa" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "lp-numero" }, i + 1), /* @__PURE__ */ React.createElement("span", { className: "lp-texto" }, resaltarGrafo(l))))), /* @__PURE__ */ React.createElement("svg", { className: "diagrama lg-grafo", viewBox: "0 0 400 420", role: "img", "aria-label": "El grafo que arman las 12 líneas" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("text", { x: 138, y: 8, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: L.estado ? "t-acento" : "t-suave", fontWeight: 700 }, "estado: Triaje"), /* @__PURE__ */ React.createElement(GrafoFlujo, { N, id, s: 0.86, visibles: L.visibles, luz: L.luz, subs: false }), L.ruta ? /* @__PURE__ */ React.createElement(Chip, { x: N.clasificar.x + 130, y: N.clasificar.y + 6, texto: "ruta(estado)", px: 14, clase: "chip-acento-2" }) : null)), !final ? /* @__PURE__ */ React.createElement("div", { className: "lp-explicacion tarjeta acento", "aria-live": "polite" }, actual.concepto ? /* @__PURE__ */ React.createElement("span", { className: "lp-concepto" }, actual.concepto) : null, /* @__PURE__ */ React.createElement("p", null, actual.texto), L.recorrido ? /* @__PURE__ */ React.createElement("p", { className: "chico texto-suave lg-ruta" }, "En la corrida, la ruta fue START → clasificar → buscar → responder → END. La categoría salió de un modelo simulado.") : null) : /* @__PURE__ */ React.createElement("p", { className: "mediano lg-resumen" }, "Las 12 líneas arman el grafo de la derecha: el estado, tres nodos, aristas fijas y una arista condicional."), /* @__PURE__ */ React.createElement("p", { className: "chico texto-suave lp-nota" }, "Arriba del grafo van los import, el estado Triaje y las tres funciones de los nodos."));
  }
  var PIE_FLUJO_AGENTE = [
    "Los dos son grafos de LangGraph. Sus aristas condicionales van con línea punteada.",
    "En el flujo, la arista condicional es código: la función ruta lee la categoría.",
    "En el agente, la decide la respuesta del modelo: si pidió herramientas, sigue tools."
  ];
  function FlujoYAgente({ paso = 0, final }) {
    useFuentes();
    const id = useIdSvg("punta-fya");
    const p = final ? 2 : paso;
    const N = nodosFlujo(-40, 24, 0.9);
    const I = nodo(800, 56, 130, 44, "pildora");
    const M = nodo(800, 176, 170, 70);
    const T = nodo(1085, 316, 170, 70);
    const E = nodo(800, 410, 130, 44, "pildora");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1200 470", role: "img", "aria-label": "El grafo del flujo al lado del grafo de create_agent" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement("text", { x: 230, y: 10, textAnchor: "middle", dominantBaseline: "central", fontSize: 20, fontWeight: 700, className: "t-acento-2" }, "Flujo"), /* @__PURE__ */ React.createElement("text", { x: 900, y: 10, textAnchor: "middle", dominantBaseline: "central", fontSize: 20, fontWeight: 700, className: "t-acento" }, "Agente: create_agent"), /* @__PURE__ */ React.createElement(GrafoFlujo, { N, id, s: 0.9, luz: { condicional: p >= 1 }, subs: false }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, /* @__PURE__ */ React.createElement(Chip, { x: 92, y: N.clasificar.y + 86, texto: "decide el código", px: 15, clase: "chip-acento-2" })), /* @__PURE__ */ React.createElement("line", { x1: 620, y1: 30, x2: 620, y2: 450, className: "separador" }), /* @__PURE__ */ React.createElement(Flecha, { de: I, a: M, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: M, a: T, curva: -40, punteada: true, rotulo: "pidió herramientas", idPunta: id, clase: p >= 2 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: T, a: M, curva: -40, punteada: true, rotulo: "resultado", idPunta: id, clase: p >= 2 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: M, a: E, punteada: true, rotulo: "no pidió", idPunta: id, clase: p >= 2 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: I, titulo: "START", px: 16, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" }), /* @__PURE__ */ React.createElement(Nodo, { n: M, titulo: "model", sub: "llama al modelo", px: 21, pxSub: 14, familia: "Inter", clase: p >= 2 ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: T, titulo: "tools", sub: "corre las herramientas", px: 21, pxSub: 14, familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: E, titulo: "END", px: 16, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 2) }, /* @__PURE__ */ React.createElement(Chip, { x: 1060, y: 150, texto: "decide el modelo", px: 15, clase: "chip-acento" }))), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_FLUJO_AGENTE, paso: p }));
  }
  var CURVAS = [
    { p: "0.99", c: "var(--exito)" },
    { p: "0.95", c: "var(--acento)" },
    { p: "0.90", c: "var(--aviso)" },
    { p: "0.80", c: "var(--alerta)" }
  ];
  var PIE_ERRORES = [
    "Si cada paso acierta con probabilidad p, n pasos seguidos aciertan con p elevado a n.",
    "Con p = 0.99, a los 20 pasos todavía acierta el 82 % de las veces.",
    "Con p = 0.95, a los 10 pasos acierta el 60 %. A los 20, el 36 %.",
    "Con p = 0.90, a los 20 pasos acierta el 12 %.",
    "Con p = 0.80, a los 20 pasos casi nunca acierta: el 1 %."
  ];
  var dos = (v) => v.toFixed(2);
  var pct = (v) => `${Math.round(v * 100)} %`;
  function CuentaErrores({ paso = 0, final, interactivo = false }) {
    useFuentes();
    const p = final ? 4 : paso;
    const [propio, setPropio] = useState3(0.97);
    const W = 640;
    const H = 300;
    const x0 = 70;
    const y0 = 20;
    const X = (n) => x0 + (n - 1) / 19 * W;
    const Y = (v) => y0 + H - v * H;
    const curva = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
    const valsPropio = Array.from({ length: 20 }, (_, i) => propio ** (i + 1));
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo cuenta-errores" }, /* @__PURE__ */ React.createElement("div", { className: "ce-cuerpo" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 850 390", role: "img", "aria-label": "La probabilidad de acertar todos los pasos, de 1 a 20 pasos, para cuatro valores de p" }, [0, 0.25, 0.5, 0.75, 1].map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement("line", { x1: x0, y1: Y(v), x2: x0 + W, y2: Y(v), className: "rejilla" }), /* @__PURE__ */ React.createElement("text", { x: x0 - 12, y: Y(v), textAnchor: "end", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, v.toFixed(2)))), [1, 5, 10, 15, 20].map((n) => /* @__PURE__ */ React.createElement("text", { key: n, x: X(n), y: y0 + H + 22, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, n)), /* @__PURE__ */ React.createElement("text", { x: x0 + W / 2, y: y0 + H + 52, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: "t-suave" }, "pasos seguidos (n)"), /* @__PURE__ */ React.createElement("line", { x1: X(10), y1: y0, x2: X(10), y2: y0 + H, className: "guia" }), CURVAS.map((k, i) => {
      const vals = cuentas_s4_default.errores[k.p];
      return /* @__PURE__ */ React.createElement("g", { key: k.p, className: ver(i < p) }, /* @__PURE__ */ React.createElement("path", { d: curva(vals), fill: "none", stroke: k.c, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" }), /* @__PURE__ */ React.createElement("circle", { cx: X(20), cy: Y(vals[19]), r: 6, fill: k.c }), /* @__PURE__ */ React.createElement("text", { x: X(20) + 12, y: Y(vals[19]), dominantBaseline: "central", fontSize: 16, fontWeight: 700, fill: k.c }, "p = ", k.p));
    }), interactivo ? /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("path", { d: curva(valsPropio), fill: "none", stroke: "var(--acento-2)", strokeWidth: 3, strokeDasharray: "8 7" })) : null), /* @__PURE__ */ React.createElement("table", { className: "tabla-datos ce-tabla" }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "p"), /* @__PURE__ */ React.createElement("th", null, "10 pasos"), /* @__PURE__ */ React.createElement("th", null, "20 pasos"))), /* @__PURE__ */ React.createElement("tbody", null, CURVAS.map((k, i) => /* @__PURE__ */ React.createElement("tr", { key: k.p, className: ver(i < p) }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("span", { className: "punto-leyenda", style: { background: k.c } }), k.p), /* @__PURE__ */ React.createElement("td", null, dos(cuentas_s4_default.errores[k.p][9])), /* @__PURE__ */ React.createElement("td", null, dos(cuentas_s4_default.errores[k.p][19])))), interactivo ? /* @__PURE__ */ React.createElement("tr", { className: "ce-propio" }, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("span", { className: "punto-leyenda raya" }), propio.toFixed(3)), /* @__PURE__ */ React.createElement("td", null, dos(valsPropio[9])), /* @__PURE__ */ React.createElement("td", null, dos(valsPropio[19]))) : null))), interactivo ? /* @__PURE__ */ React.createElement("label", { className: "ce-control" }, /* @__PURE__ */ React.createElement("span", null, "Prueba tu propio p:"), /* @__PURE__ */ React.createElement("input", { type: "range", min: "0.5", max: "0.999", step: "0.001", value: propio, onChange: (e) => setPropio(Number(e.target.value)) }), /* @__PURE__ */ React.createElement("b", null, propio.toFixed(3)), /* @__PURE__ */ React.createElement("span", { className: "texto-suave" }, "a los 20 pasos: ", pct(valsPropio[19]))) : null, /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ERRORES, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Cuenta, no corrida" })));
  }
  var PIE_ARBOL = [
    "El árbol de la sesión 1, recorrido con el triaje de R-01. En cada rama, lo que cuesta.",
    "Una sola llamada lleva en el prompt todos los problemas conocidos. Ya cuesta más que el flujo.",
    "Los pasos son siempre los mismos: clasificar, buscar si es un fallo y responder. Es un flujo.",
    `Un agente daría ${FORMAS.agente.pasos} pasos con ${FORMAS.agente.llamadas_modelo} llamadas al modelo. Costaría ${veces(FORMAS.agente.costo_usd, FORMAS.flujo.costo_usd)} veces lo que cuesta el flujo.`,
    "Con R-01, el árbol llega a un flujo. El Laboratorio 4B lo pone a prueba con ocho reportes."
  ];
  function ArbolEvidencia({ paso = 0, final }) {
    useFuentes();
    const id = useIdSvg("punta-arbol");
    const p = final ? 4 : paso;
    const P1 = nodo(290, 50, 560, 70);
    const P2 = nodo(290, 180, 560, 70);
    const P3 = nodo(290, 310, 560, 70);
    const R1 = nodo(935, 50, 450, 70);
    const R2 = nodo(935, 180, 450, 70);
    const R3 = nodo(935, 310, 450, 70);
    const f = FORMAS;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo arbol-evidencia" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 1200 420", role: "img", "aria-label": "El árbol de decisión recorrido con el triaje de R-01, con el costo de cada rama" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement(Flecha, { de: P1, a: R1, idPunta: id, rotulo: "sí", pxRotulo: 15, clase: p >= 1 ? "flecha-tenue" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: P1, a: P2, idPunta: id, rotulo: "no", pxRotulo: 15, clase: p >= 1 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: P1, titulo: "¿Una sola llamada al modelo resuelve la tarea?", px: 21, familia: "Inter", pesoTitulo: 600, clase: p === 1 && !final ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: R1, titulo: "LLM directo", sub: p >= 1 ? `${f.llm_directo.pasos} paso · ${usd(f.llm_directo.costo_usd, 6)}` : " ", px: 21, pxSub: 15, clase: p >= 1 ? "nodo-apagado" : "" }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, /* @__PURE__ */ React.createElement(Flecha, { de: P2, a: R2, idPunta: id, rotulo: "sí", pxRotulo: 15, clase: p >= 2 ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: P2, a: P3, idPunta: id, rotulo: "no", pxRotulo: 15, clase: p >= 2 ? "flecha-tenue" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: P2, titulo: "¿Los pasos son siempre los mismos?", px: 21, familia: "Inter", pesoTitulo: 600, clase: p === 2 && !final ? "acento nodo-encendido" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: R2, titulo: "Flujo", sub: p >= 2 ? `${f.flujo.pasos} pasos · ${usd(f.flujo.costo_usd, 6)}` : " ", px: 21, pxSub: 15, clase: p >= 2 ? "acento-2 nodo-encendido" : "" })), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 3) }, /* @__PURE__ */ React.createElement(Flecha, { de: P3, a: R3, idPunta: id, rotulo: "sí", pxRotulo: 15, clase: "flecha-tenue" }), /* @__PURE__ */ React.createElement(Nodo, { n: P3, titulo: "¿El camino depende de lo que encuentra?", px: 21, familia: "Inter", pesoTitulo: 600, clase: "nodo-apagado" }), /* @__PURE__ */ React.createElement(Nodo, { n: R3, titulo: "Agente", sub: `${f.agente.pasos} pasos · ${usd(f.agente.costo_usd, 6)}`, px: 21, pxSub: 15, clase: "nodo-apagado" })), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 4) }, /* @__PURE__ */ React.createElement(Chip, { x: 935, y: 392, texto: `El agente costaría ${veces(f.agente.costo_usd, f.flujo.costo_usd)} veces el flujo`, px: 16, clase: "chip-acento-2" }))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ARBOL, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Simulado · tokens con o200k_base" })));
  }
  function GrafoProyecto() {
    useFuentes();
    const id = useIdSvg("punta-proyecto");
    const I = nodo(330, 34, 130, 44, "pildora");
    const C = nodo(330, 128, 190, 66);
    const Es = nodo(100, 238, 180, 66);
    const Inv = nodo(580, 238, 230, 78);
    const R = nodo(330, 340, 190, 66);
    const F = nodo(330, 436, 130, 44, "pildora");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo grafo-proyecto" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "-10 0 730 470", role: "img", "aria-label": "Ejemplo de grafo de un proyecto: un flujo con un paso agente" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id })), /* @__PURE__ */ React.createElement(Flecha, { de: I, a: C, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: C, a: Es, punteada: true, idPunta: id, rotulo: "sin categoría", pxRotulo: 14, desplazar: { x: -30, y: -8 } }), /* @__PURE__ */ React.createElement(Flecha, { de: C, a: Inv, punteada: true, idPunta: id, rotulo: "fallo de la app", pxRotulo: 14, desplazar: { x: 36, y: -8 } }), /* @__PURE__ */ React.createElement(Flecha, { de: C, a: R, punteada: true, idPunta: id, rotulo: "otra", pxRotulo: 14 }), /* @__PURE__ */ React.createElement(Flecha, { de: Inv, a: R, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: Es, a: F, curva: 50, idPunta: id }), /* @__PURE__ */ React.createElement(Flecha, { de: R, a: F, idPunta: id }), /* @__PURE__ */ React.createElement(Nodo, { n: I, titulo: "START", px: 16, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" }), /* @__PURE__ */ React.createElement(Nodo, { n: C, titulo: "clasificar", sub: "usa el LLM", px: 20, pxSub: 14, familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: Es, titulo: "escalar", sub: "una persona revisa", px: 20, pxSub: 14, familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: Inv, titulo: "investigar", sub: "paso agente: model ⇄ tools", px: 21, pxSub: 14, familia: "Inter", clase: "acento nodo-encendido" }), /* @__PURE__ */ React.createElement(Nodo, { n: R, titulo: "responder", sub: "usa el LLM", px: 20, pxSub: 14, familia: "Inter" }), /* @__PURE__ */ React.createElement(Nodo, { n: F, titulo: "END", px: 16, familia: "Inter", pesoTitulo: 600, clase: "nodo-tenue" })), /* @__PURE__ */ React.createElement("div", { className: "gp-notas" }, /* @__PURE__ */ React.createElement("div", { className: "tarjeta acento-2" }, /* @__PURE__ */ React.createElement("b", null, "Flujo"), /* @__PURE__ */ React.createElement("span", null, "Clasificar, la ruta y responder. Sus pasos son fijos.")), /* @__PURE__ */ React.createElement("div", { className: "tarjeta acento" }, /* @__PURE__ */ React.createElement("b", null, "Agente"), /* @__PURE__ */ React.createElement("span", null, "Investigar. Un fallo nuevo puede pedir varias búsquedas.")), /* @__PURE__ */ React.createElement("div", { className: "tarjeta alerta" }, /* @__PURE__ */ React.createElement("b", null, "Condición de parada"), /* @__PURE__ */ React.createElement("span", null, "Investigar termina al responder, o a las 3 llamadas al modelo."))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas gp-pie" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "Supuesto del ejemplo: los fallos nuevos piden varias búsquedas en los problemas conocidos."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Ejemplo ilustrativo" })));
  }
  var PIE_PRUEBAS3 = [
    "Las pruebas de la capa 3 se arman como una cuadrícula. Cada clic agrega una fila.",
    "Fila 1. Cada nodo, solo y con entradas fijas: ¿entrega la salida esperada?",
    "Fila 2. La ruta esperada en los casos del grupo: ¿el grafo siguió el camino previsto?",
    "Fila 3. La condición de parada: termina con una respuesta, o el límite lo detiene.",
    "Fila 4. Un caso que no necesita herramientas: responde sin llamarlas.",
    "Fila 5. Cada prueba queda en la tabla de resultados, con las columnas del Anexo J.7."
  ];
  var NODOS_EJEMPLO = [
    { rotulo: "clasificar", pasa: true },
    { rotulo: "investigar", pasa: true },
    { rotulo: "responder", pasa: true },
    { rotulo: "escalar", pasa: true }
  ];
  var RUTAS = [true, true, true, false, true, true, true, true, true, true];
  var PARADA = [
    { rotulo: "Termina", pasa: true },
    { rotulo: "Bucle grabado", pasa: true }
  ];
  var COLUMNAS3 = ["forma", "caso_id", "etapa", "tipo_prueba", "esperado", "obtenido", "resultado", "pasos", "llamadas_herramientas", "tokens_entrada", "tokens_salida", "costo_usd", "latencia_s"];
  function Celdas({ patron, encendidas, rotulos }) {
    return /* @__PURE__ */ React.createElement("div", { className: `celdas2 ${rotulos ? "rotuladas" : ""}` }, patron.map((ok, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: `celda2 ${encendidas ? ok ? "pasa" : "falla" : ""}`, style: { transitionDelay: `${i * 0.06}s` } }, /* @__PURE__ */ React.createElement("small", null, rotulos ? rotulos[i] : `C${String(i + 1).padStart(2, "0")}`), /* @__PURE__ */ React.createElement("b", null, encendidas ? ok ? "✓" : "✗" : ""))));
  }
  function FilaPrueba({ activa, titulo, sub, children }) {
    return /* @__PURE__ */ React.createElement("div", { className: `fila-prueba2 ${activa ? "activa" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "rotulo-prueba2" }, /* @__PURE__ */ React.createElement("b", null, titulo), /* @__PURE__ */ React.createElement("small", null, sub)), children);
  }
  function PruebasCapa3({ paso = 0, final }) {
    useFuentes();
    const p = final ? 5 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "pruebas-capa2 pruebas-capa3" }, /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 1, titulo: "Cada nodo", sub: "con entradas fijas" }, /* @__PURE__ */ React.createElement(Celdas, { patron: NODOS_EJEMPLO.map((n) => n.pasa), encendidas: p >= 1, rotulos: NODOS_EJEMPLO.map((n) => n.rotulo) })), /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 2, titulo: "La ruta esperada", sub: "en los casos del grupo" }, /* @__PURE__ */ React.createElement(Celdas, { patron: RUTAS, encendidas: p >= 2 })), /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 3, titulo: "La condición de parada", sub: "y el límite de pasos" }, /* @__PURE__ */ React.createElement(Celdas, { patron: PARADA.map((x) => x.pasa), encendidas: p >= 3, rotulos: PARADA.map((x) => x.rotulo) })), /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 4, titulo: "Sin herramientas", sub: "un caso que no las necesita" }, /* @__PURE__ */ React.createElement(Celdas, { patron: [true], encendidas: p >= 4, rotulos: ["Responde sin llamarlas"] })), /* @__PURE__ */ React.createElement("div", { className: `fila-j7 ${ver(p >= 5)}` }, /* @__PURE__ */ React.createElement("b", null, "Tabla de resultados"), /* @__PURE__ */ React.createElement("div", null, COLUMNAS3.map((c) => /* @__PURE__ */ React.createElement("span", { key: c }, c))))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_PRUEBAS3, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Resultados ilustrativos" })));
  }

  // src/evidencia.jsx
  var PUNTOS = [
    { nombre: "LATS (GPT-4)", tipo: "complejo", costo: 134.5, acierto: 88, dx: -14, ancla: "end", dy: 18 },
    { nombre: "LDB (GPT-4)", tipo: "complejo", costo: 6.36, acierto: 93.3, dx: 14 },
    { nombre: "Reflexion (GPT-4)", tipo: "complejo", costo: 3.9, acierto: 87.8, dx: 14, dy: 4 },
    { nombre: "Warming (GPT-4)", tipo: "simple", costo: 2.45, acierto: 93.2, dx: -14, dy: -12, ancla: "end" },
    { nombre: "Retry (GPT-4)", tipo: "simple", costo: 2.51, acierto: 92, dx: -14, dy: 8, ancla: "end" },
    { nombre: "Escalation", tipo: "simple", costo: 0.27, acierto: 85, dx: 14 },
    { nombre: "GPT-4 solo", tipo: "modelo", costo: 1.93, acierto: 89.6, dx: -12, dy: 14, ancla: "end" },
    { nombre: "GPT-3.5 solo", tipo: "modelo", costo: 0.05, acierto: 73.9, dx: 14 }
  ];
  var TIPOS = {
    complejo: { rotulo: "Agente complejo", c: "var(--alerta)" },
    simple: { rotulo: "Línea base simple", c: "var(--exito)" },
    modelo: { rotulo: "Modelo sin agente", c: "var(--texto-tenue)" }
  };
  var PIE_KAPOOR = [
    "Cada punto es una forma de resolver HumanEval: su costo total y su acierto promedio.",
    "Los agentes complejos: LATS acierta el 88 % y cuesta USD 134.50.",
    "Las líneas base simples, como reintentar, aciertan lo mismo o más por una fracción del costo."
  ];
  function CostoAciertos({ paso = 0, final }) {
    useFuentes();
    const p = final ? 2 : paso;
    const W = 820;
    const H = 300;
    const x0 = 90;
    const y0 = 24;
    const lmin = Math.log10(0.03);
    const lmax = Math.log10(300);
    const X = (c) => x0 + (Math.log10(c) - lmin) / (lmax - lmin) * W;
    const Y = (a) => y0 + H - (a - 70) / 30 * H;
    const brilla = (t) => p === 1 && t === "complejo" || p >= 2 && t === "simple" || final && t !== "modelo";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo costo-aciertos" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama", viewBox: "0 0 960 400", role: "img", "aria-label": "Costo total frente a acierto de varios agentes en HumanEval, según Kapoor et al." }, [70, 80, 90, 100].map((a) => /* @__PURE__ */ React.createElement("g", { key: a }, /* @__PURE__ */ React.createElement("line", { x1: x0, y1: Y(a), x2: x0 + W, y2: Y(a), className: "rejilla" }), /* @__PURE__ */ React.createElement("text", { x: x0 - 12, y: Y(a), textAnchor: "end", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, a, " %"))), [0.1, 1, 10, 100].map((c) => /* @__PURE__ */ React.createElement("g", { key: c }, /* @__PURE__ */ React.createElement("line", { x1: X(c), y1: y0, x2: X(c), y2: y0 + H, className: "rejilla" }), /* @__PURE__ */ React.createElement("text", { x: X(c), y: y0 + H + 22, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, c < 1 ? c.toFixed(1) : c))), /* @__PURE__ */ React.createElement("text", { x: x0 + W / 2, y: y0 + H + 52, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: "t-suave" }, "costo total en USD (escala logarítmica)"), /* @__PURE__ */ React.createElement("text", { x: 22, y: y0 + H / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: "t-suave", transform: `rotate(-90 22 ${y0 + H / 2})` }, "acierto"), PUNTOS.map((q) => {
      const t = TIPOS[q.tipo];
      const on = brilla(q.tipo);
      return /* @__PURE__ */ React.createElement("g", { key: q.nombre, className: `punto-kapoor ${on ? "encendido" : p > 0 && !final ? "apagado" : ""}` }, /* @__PURE__ */ React.createElement("circle", { cx: X(q.costo), cy: Y(q.acierto), r: on ? 10 : 8, fill: t.c }), /* @__PURE__ */ React.createElement("text", { x: X(q.costo) + q.dx, y: Y(q.acierto) + (q.dy || 0), textAnchor: q.ancla || "start", dominantBaseline: "central", fontSize: 15, fontWeight: 600 }, q.nombre));
    }), /* @__PURE__ */ React.createElement("g", { className: ver(p >= 2) }, /* @__PURE__ */ React.createElement("path", { d: `M${X(2.45)} ${Y(93.2) - 12} V${Y(97.6)} H${X(134.5)} V${Y(88) - 12}`, className: "arista punteada corchete", fill: "none" }), /* @__PURE__ */ React.createElement("rect", { x: X(17) - 196, y: Y(97.6) - 15, width: 392, height: 30, rx: 15, className: "pastilla-corchete" }), /* @__PURE__ */ React.createElement("text", { x: X(17), y: Y(97.6), textAnchor: "middle", dominantBaseline: "central", fontSize: 16, fontWeight: 700, className: "t-acento" }, "LATS: unas 55 veces el costo, 5 puntos menos"))), /* @__PURE__ */ React.createElement("div", { className: "leyenda-puntos" }, Object.entries(TIPOS).map(([k, t]) => /* @__PURE__ */ React.createElement("span", { key: k }, /* @__PURE__ */ React.createElement("i", { style: { background: t.c } }), t.rotulo))), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_KAPOOR, paso: p }));
  }
  var PASOS_PROD = [
    { rotulo: "1 a 4", n: 28 },
    { rotulo: "5 a 10", n: 13 },
    { rotulo: "decenas", n: 10 },
    { rotulo: "cientos", n: 3 },
    { rotulo: "miles", n: 2 },
    { rotulo: "sin límite", n: 4 }
  ];
  function PasosProduccion() {
    const total = PASOS_PROD.reduce((s, x) => s + x.n, 0);
    const max = Math.max(...PASOS_PROD.map((x) => x.n));
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo pasos-produccion" }, /* @__PURE__ */ React.createElement("div", { className: "pp-barras", role: "img", "aria-label": "Pasos que da un agente en producción antes de que intervenga una persona" }, PASOS_PROD.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: x.rotulo, className: `pp-columna ${i < 2 ? "pp-mayoria" : ""}` }, /* @__PURE__ */ React.createElement("b", null, x.n), /* @__PURE__ */ React.createElement("span", { className: "pp-barra", style: { height: `${x.n / max * 100}%` } }), /* @__PURE__ */ React.createElement("small", null, x.rotulo)))), /* @__PURE__ */ React.createElement("p", { className: "pp-eje" }, "pasos antes de que intervenga una persona · ", total, " respuestas"));
  }

  // src/principal.jsx
  var { useState: useState4, useEffect: useEffect2 } = React;
  var REGISTRO = {
    "mapa-41": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "41" } },
    "mapa-42": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "42" } },
    "mapa-sintesis-41": { componente: MapaSesion, pasos: 0, titulo: "Síntesis", props: { modo: "sintesis" } },
    "mapa-sintesis-42": { componente: MapaSesion, pasos: 0, titulo: "Síntesis", props: { modo: "42", completo: true } },
    minimapa: { componente: Minimapa, pasos: 0 },
    // Bloque 4.1
    "llamada-ciclo": { componente: LlamadaACiclo, pasos: 1, titulo: "De una llamada a un ciclo" },
    "agente-entorno": { componente: AgenteEntorno, pasos: 0, titulo: "Un agente y su entorno" },
    "percibir-decidir-actuar": { componente: PercibirDecidirActuar, pasos: 5, titulo: "Percibir, decidir, actuar" },
    "resultados-react": { componente: ResultadosReAct, pasos: 0, titulo: "Lo que midió ReAct" },
    "pensar-actuar-observar": { componente: PensarActuarObservar, pasos: 5, titulo: "Pensar, actuar, observar" },
    "armar-agente": { componente: ArmarAgente, pasos: 5, titulo: "Armar un agente" },
    "codigo-agente": { componente: CodigoAgente, pasos: 5, titulo: "El código de un agente" },
    "traza-paso": { componente: TrazaPasoAPaso, pasos: 5, titulo: "La traza paso a paso" },
    "tokens-paso": { componente: TokensPorPaso, pasos: 3, titulo: "Los tokens crecen en cada paso" },
    "grafo-agente": { componente: GrafoAgente, pasos: 1, titulo: "El grafo por dentro" },
    "tres-trazas": { componente: TresTrazas, pasos: 6, titulo: "Tres ciclos con paradas (break)" },
    "costo-bucle": { componente: CostoBucle, pasos: 4, titulo: "Lo que cuesta un bucle" },
    "demo-limite": { componente: DemoLimite, pasos: 0, titulo: "Demostración: el límite de pasos" },
    // Bloque 4.2
    "tres-formas": { componente: TresFormas, pasos: 5, titulo: "La misma tarea, tres formas" },
    "construir-grafo": { componente: ConstruirGrafo, pasos: 6, titulo: "Construir un grafo" },
    "leer-grafo": { componente: LeerGrafo, pasos: 7, titulo: "Leer un grafo corto" },
    "flujo-agente": { componente: FlujoYAgente, pasos: 2, titulo: "Un agente también es un grafo" },
    "cuenta-errores": { componente: CuentaErrores, pasos: 4, titulo: "La cuenta de los errores" },
    "errores-taller": { componente: CuentaErrores, pasos: 4, titulo: "La cuenta de los errores", props: { interactivo: true } },
    "costo-aciertos": { componente: CostoAciertos, pasos: 2, titulo: "Más complejo no siempre es mejor" },
    "pasos-produccion": { componente: PasosProduccion, pasos: 0, titulo: "Los agentes en producción" },
    "arbol-evidencia": { componente: ArbolEvidencia, pasos: 4, titulo: "El árbol con evidencia" },
    "grafo-proyecto": { componente: GrafoProyecto, pasos: 0, titulo: "El grafo del proyecto: un ejemplo" },
    "pruebas-capa3": { componente: PruebasCapa3, pasos: 5, titulo: "Las pruebas de la capa 3" }
  };
  var clases = () => document.documentElement.classList;
  var imprimiendo = () => clases().contains("print-pdf") || /print-pdf/.test(window.location.search);
  var modoFinal = () => clases().contains("movimiento-reducido") || clases().contains("sin-3d") || imprimiendo();
  var modoQuieto = () => clases().contains("movimiento-reducido") || imprimiendo();
  var montajes = [];
  function dibujar(m) {
    const C = m.def.componente;
    m.raiz.render(/* @__PURE__ */ React.createElement(C, { paso: m.paso, final: m.final, quieto: m.quieto, base: m.base, ...m.def.props || {}, ...m.extra }));
  }
  function Solo({ def, base, extra, final, quieto }) {
    const [paso, setPaso] = useState4(final ? def.pasos : 0);
    useEffect2(() => {
      const tecla = (e) => {
        const tag = e.target && e.target.tagName || "";
        if (/input|textarea|select|button/i.test(tag)) return;
        if (e.key === "ArrowRight" || e.key === "PageDown") setPaso((k) => Math.min(def.pasos, k + 1));
        if (e.key === "ArrowLeft" || e.key === "PageUp") setPaso((k) => Math.max(0, k - 1));
      };
      window.addEventListener("keydown", tecla);
      return () => window.removeEventListener("keydown", tecla);
    }, [def.pasos]);
    const C = def.componente;
    return /* @__PURE__ */ React.createElement("div", { className: "solo-programa" }, def.pasos > 0 ? /* @__PURE__ */ React.createElement("div", { className: "solo-controles" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setPaso((k) => Math.max(0, k - 1)), disabled: paso === 0 }, "← Anterior"), /* @__PURE__ */ React.createElement("span", null, "Paso ", /* @__PURE__ */ React.createElement("b", null, paso), " de ", def.pasos), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setPaso((k) => Math.min(def.pasos, k + 1)), disabled: paso === def.pasos }, "Siguiente →")) : null, /* @__PURE__ */ React.createElement(C, { paso, final, quieto, base, ...def.props || {}, ...extra }));
  }
  function actualizar() {
    montajes.forEach((m) => {
      if (m.final || !m.seccion) return;
      const n = m.seccion.querySelectorAll(`.fragment.visible[data-paso="${m.nombre}"]`).length;
      if (n !== m.paso) {
        m.paso = n;
        dibujar(m);
      }
    });
  }
  function montar() {
    if (!window.React || !window.ReactDOM) {
      console.error("Falta React: revisa assets/vendor/react-18.3.1.");
      return;
    }
    cargarFuentes();
    const revealEl = document.querySelector(".reveal");
    const conReveal = !!(window.Reveal && revealEl);
    const final = modoFinal();
    const quieto = modoQuieto();
    document.querySelectorAll("[data-programa]").forEach((el) => {
      const nombre = el.getAttribute("data-programa");
      const def = REGISTRO[nombre];
      if (!def) {
        console.error(`Programa desconocido: ${nombre}`);
        return;
      }
      const extra = {};
      if (el.dataset.resaltar) extra.resaltar = el.dataset.resaltar;
      const base = el.dataset.base || "assets/";
      const raiz = ReactDOM.createRoot(el);
      el.classList.add("programa-montado");
      if (!conReveal) {
        raiz.render(/* @__PURE__ */ React.createElement(Solo, { def, base, extra, final, quieto }));
        return;
      }
      const seccion = el.closest("section");
      if (seccion && !final && def.pasos > 0) {
        for (let k = 0; k < def.pasos; k++) {
          const s = document.createElement("span");
          s.className = "fragment paso-programa";
          s.setAttribute("data-paso", nombre);
          s.setAttribute("aria-hidden", "true");
          seccion.appendChild(s);
        }
      }
      const m = { el, nombre, seccion, def, raiz, paso: final ? def.pasos : 0, final, quieto, base, extra };
      montajes.push(m);
      dibujar(m);
    });
    if (conReveal) {
      ["ready", "slidechanged", "fragmentshown", "fragmenthidden", "overviewhidden"].forEach((ev) => revealEl.addEventListener(ev, actualizar));
    }
  }
  window.ProgramasS4 = { REGISTRO, actualizar };
  montar();
})();
