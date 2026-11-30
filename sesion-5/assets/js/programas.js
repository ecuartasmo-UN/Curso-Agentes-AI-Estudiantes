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
  function CicloS4({ x0 = 0, y0 = 0, s = 1, idPunta, resaltarTools }) {
    const N = {
      pedido: nodo(x0 + 92 * s, y0 + 110 * s, 150 * s, 62 * s, "pildora"),
      modelo: nodo(x0 + 330 * s, y0 + 110 * s, 170 * s, 84 * s),
      decision: nodo(x0 + 600 * s, y0 + 110 * s, 230 * s, 128 * s, "rombo"),
      herramientas: nodo(x0 + 600 * s, y0 + 282 * s, 210 * s, 76 * s),
      respuesta: nodo(x0 + 900 * s, y0 + 110 * s, 220 * s, 70 * s, "pildora")
    };
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: N.pedido, a: N.modelo, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.modelo, a: N.decision, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.respuesta, rotulo: "no", idPunta, pxRotulo: 15 * s }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.herramientas, rotulo: "sí", idPunta, pxRotulo: 15 * s }), /* @__PURE__ */ React.createElement(Flecha, { de: N.herramientas, a: N.modelo, curva: -70 * s, rotulo: "resultado", idPunta, pxRotulo: 15 * s }), /* @__PURE__ */ React.createElement(Nodo, { n: N.pedido, titulo: "Pedido", px: 21 * s }), /* @__PURE__ */ React.createElement(Nodo, { n: N.modelo, titulo: "Modelo", sub: "decide el paso", px: 23 * s, pxSub: 14 * s }), /* @__PURE__ */ React.createElement(Nodo, { n: N.decision, titulo: ["¿Pidió una", "herramienta?"], px: 19 * s }), /* @__PURE__ */ React.createElement(
      Nodo,
      {
        n: N.herramientas,
        titulo: "tools",
        sub: "corre las herramientas",
        px: 22 * s,
        pxSub: 14 * s,
        clase: resaltarTools ? "acento nodo-encendido" : ""
      }
    ), /* @__PURE__ */ React.createElement(Nodo, { n: N.respuesta, titulo: "Respuesta final", px: 20 * s }));
  }
  var NODOS_MAPA = {
    pedido: nodo(85, 80, 130, 58, "pildora"),
    modelo: nodo(275, 80, 150, 72),
    propuesta: nodo(500, 80, 200, 82),
    permitida: nodo(748, 80, 196, 124, "rombo"),
    herramienta: nodo(1012, 92, 236, 156),
    resultado: nodo(748, 290, 236, 70),
    respuesta: nodo(275, 290, 190, 60, "pildora")
  };
  function CaminoLlamada({ encendidos = [], idPunta, quieto, particulas = true }) {
    const N = NODOS_MAPA;
    const on = (id) => encendidos.includes(id);
    const cls = (id) => encendidos.length === 0 ? "" : on(id) ? "acento nodo-encendido" : "nodo-apagado";
    const clsChip = (id) => encendidos.length === 0 ? "" : on(id) ? "chip-acento" : "chip-tenue";
    const vuelta = caminoFlecha(N.resultado, N.modelo, 0);
    const H = N.herramienta;
    const anchoChip = H.w - 34;
    const chip = (id, y, texto) => /* @__PURE__ */ React.createElement("g", { className: `chip ${clsChip(id)}` }, /* @__PURE__ */ React.createElement("rect", { x: H.x - anchoChip / 2, y: y - 19, width: anchoChip, height: 38, rx: 19 }), /* @__PURE__ */ React.createElement("text", { x: H.x, y, textAnchor: "middle", dominantBaseline: "central", fontSize: 17, fontWeight: 700 }, texto));
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: N.pedido, a: N.modelo, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.modelo, a: N.propuesta, idPunta, clase: on("propuesta") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.propuesta, a: N.permitida, idPunta, clase: on("permitida") ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.permitida, a: N.herramienta, rotulo: "sí", idPunta, clase: on("permitida") ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.permitida, a: N.resultado, rotulo: "no: lo informa", idPunta, clase: on("permitida") ? "flecha-encendida-2" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.herramienta, a: N.resultado, idPunta, clase: on("resultado") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.resultado, a: N.modelo, rotulo: "mensaje de herramienta", idPunta, clase: on("resultado") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Flecha, { de: N.modelo, a: N.respuesta, rotulo: "sin más llamadas", idPunta }), particulas && on("resultado") ? /* @__PURE__ */ React.createElement(Particulas, { d: vuelta.d, n: 2, c: "var(--acento)", dur: 3.4, r: 5, quieto }) : null, /* @__PURE__ */ React.createElement(Nodo, { n: N.pedido, titulo: "Pedido", px: 21, clase: cls("pedido") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.modelo, titulo: "Modelo", sub: "decide", px: 23, pxSub: 14, clase: cls("modelo") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.propuesta, titulo: "Propuesta", sub: "nombre y argumentos", px: 22, pxSub: 15, clase: cls("propuesta") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.permitida, titulo: ["¿Está", "permitida?"], px: 19, clase: `${cls("permitida")} ${on("permitida") ? "acento-2" : ""}` }), /* @__PURE__ */ React.createElement("g", { className: `nodo ${encendidos.length === 0 ? "" : on("herramienta") || on("local") || on("remota") ? "acento" : "nodo-apagado"}` }, /* @__PURE__ */ React.createElement("rect", { x: H.x - H.w / 2, y: H.y - H.h / 2, width: H.w, height: H.h, rx: 14 }), /* @__PURE__ */ React.createElement(
      "text",
      {
        x: H.x,
        y: H.y - 50,
        textAnchor: "middle",
        dominantBaseline: "central",
        fontSize: 22,
        fontWeight: 700,
        className: "t-titulo",
        style: { fontFamily: '"Space Grotesk", sans-serif' }
      },
      "Herramienta"
    )), chip("local", H.y - 4, "local · @tool"), chip("remota", H.y + 44, "remota · MCP"), /* @__PURE__ */ React.createElement(Nodo, { n: N.resultado, titulo: "Resultado o error", px: 20, clase: cls("resultado") }), /* @__PURE__ */ React.createElement(Nodo, { n: N.respuesta, titulo: "Respuesta", px: 21, clase: cls("respuesta") }));
  }
  var PIE_MAPA = {
    51: [
      "El camino de una llamada: el modelo propone, el programa revisa y ejecuta, y el resultado vuelve al modelo.",
      "Este bloque trata la propuesta, la definición de una herramienta local con @tool y su resultado, o su error."
    ],
    52: [
      "El mismo camino del bloque 5.1. La herramienta puede vivir en tu programa o en otro sistema.",
      "Este bloque trata la herramienta remota, conectada por MCP, y la puerta de los permisos."
    ],
    sintesis: ["El camino completo: propuesta, permiso, herramienta local o remota, y resultado o error."]
  };
  function MapaSesion({ paso = 0, final, quieto, modo = "51" }) {
    useFuentes();
    const idP = useIdSvg("punta-mapa");
    const p = final ? 1 : paso;
    let encendidos = [];
    if (modo === "sintesis") encendidos = ["pedido", "modelo", "propuesta", "permitida", "herramienta", "local", "remota", "resultado", "respuesta"];
    else if (p >= 1 && modo === "51") encendidos = ["propuesta", "herramienta", "local", "resultado"];
    else if (p >= 1 && modo === "52") encendidos = ["permitida", "remota"];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama mapa-sesion",
        viewBox: "0 0 1160 340",
        role: "img",
        "aria-label": "El camino de una llamada a una herramienta: pedido, modelo, propuesta, permiso, herramienta local o remota, resultado o error y respuesta"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement(CaminoLlamada, { encendidos, idPunta: idP, quieto })
    ), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_MAPA[modo] || PIE_MAPA[51], paso: modo === "sintesis" ? 0 : p }));
  }
  var PIE_ABRIR = [
    "En la sesión 4, el ciclo de un agente tenía un nodo tools: allí corren las herramientas que pide el modelo.",
    "Hoy abrimos ese nodo. Adentro está el camino de una llamada: la propuesta, el permiso, la herramienta y su resultado."
  ];
  function AbrirTools({ paso = 0, final, quieto }) {
    useFuentes();
    const idP = useIdSvg("punta-abrir");
    const p = final ? 1 : paso;
    const origen = "660px 282px";
    const transicion = quieto ? "none" : "transform 1.1s cubic-bezier(.4, 0, .2, 1), opacity .9s ease";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama mapa-sesion",
        viewBox: "0 0 1160 360",
        role: "img",
        "aria-label": p >= 1 ? "El nodo tools de la sesión 4, abierto: el camino de una llamada a una herramienta" : "El ciclo de un agente de la sesión 4, con su nodo tools"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement("g", { style: { transformOrigin: origen, transform: p >= 1 ? "scale(3.2)" : "none", opacity: p >= 1 ? 0 : 1, transition: transicion } }, /* @__PURE__ */ React.createElement(CicloS4, { x0: 60, y0: 0, s: 1, idPunta: idP, resaltarTools: true }), /* @__PURE__ */ React.createElement(Chip, { x: 660, y: 340, texto: "El nodo tools de la sesión 4", px: 15, clase: "chip-acento" })),
      /* @__PURE__ */ React.createElement("g", { style: { transformOrigin: origen, transform: p >= 1 ? "none" : "scale(0.18)", opacity: p >= 1 ? 1 : 0, transition: transicion } }, /* @__PURE__ */ React.createElement("g", { transform: "translate(0, 10)" }, /* @__PURE__ */ React.createElement(CaminoLlamada, { encendidos: [], idPunta: idP, quieto, particulas: false })))
    ), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ABRIR, paso: p }));
  }
  var MINI = [
    { id: "pedido", corto: "Pedido" },
    { id: "modelo", corto: "Modelo" },
    { id: "propuesta", corto: "Propuesta" },
    { id: "permitida", corto: "¿Permitida?" },
    { id: "herramienta", corto: "Herramienta" },
    { id: "resultado", corto: "Resultado" },
    { id: "respuesta", corto: "Respuesta" }
  ];
  function Minimapa({ resaltar = "" }) {
    useFuentes();
    const idM = useIdSvg("punta-mini");
    const activos = resaltar.split(",").map((s) => s.trim()).filter(Boolean);
    const gap = 14;
    const w = (1200 - gap * (MINI.length - 1)) / MINI.length;
    const y0 = 10;
    const h = 56;
    return /* @__PURE__ */ React.createElement("svg", { className: "diagrama minimapa", viewBox: "0 0 1200 76", role: "img", "aria-label": `Mapa de la sesión. Esta parte: ${activos.join(", ")}` }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("marker", { id: idM, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto" }, /* @__PURE__ */ React.createElement("path", { d: "M0 0 10 5 0 10z", className: "relleno-tenue" }))), MINI.slice(0, -1).map((n, i) => {
      const xa = i * (w + gap) + w;
      return /* @__PURE__ */ React.createElement("path", { key: n.id, className: "arista", d: `M${xa + 1} ${y0 + h / 2} H${xa + gap - 2}`, markerEnd: `url(#${idM})` });
    }), MINI.map((n, i) => {
      const on = activos.includes(n.id);
      const px = Math.min(24, 24 * (w - 16) / Math.max(1, ancho(n.corto, 24, 700, "Space Grotesk")));
      return /* @__PURE__ */ React.createElement("g", { key: n.id, className: `nodo ${on ? "acento mini-activo" : "mini-apagado"}` }, /* @__PURE__ */ React.createElement("rect", { x: i * (w + gap), y: y0, width: w, height: h, rx: 14 }), /* @__PURE__ */ React.createElement("text", { x: i * (w + gap) + w / 2, y: y0 + h / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: px, className: "t-titulo" }, n.corto));
    }));
  }

  // ../ejemplos/datos/herramientas_s5.json
  var herramientas_s5_default = {
    fecha: "2026-11-29",
    instrucciones: "Eres el asistente de desarrollo de FotoNube, una app de fotos. Usa las herramientas para consultar el repositorio. Responde en una o dos oraciones.",
    precios_usd_millon: {
      entrada: 0.1,
      salida: 0.5
    },
    tokenizer: "tiktoken 0.14.0, o200k_base",
    versiones: {
      langchain: "1.5.0",
      "langchain-core": "1.8.0",
      langgraph: "1.2.22",
      "langchain-anthropic": "1.7.10",
      tiktoken: "0.14.0"
    },
    definiciones: {
      vaga: [
        {
          nombre: "buscar_issues",
          descripcion: "Busca en el repositorio.",
          definicion: {
            name: "buscar_issues",
            input_schema: {
              properties: {
                q: {
                  type: "string"
                },
                estado: {
                  default: "",
                  type: "string"
                }
              },
              required: [
                "q"
              ],
              type: "object"
            },
            description: "Busca en el repositorio."
          },
          texto: '{"name":"buscar_issues","input_schema":{"properties":{"q":{"type":"string"},"estado":{"default":"","type":"string"}},"required":["q"],"type":"object"},"description":"Busca en el repositorio."}',
          tokens_o200k: 47
        },
        {
          nombre: "buscar_pull_requests",
          descripcion: "Busca en el repositorio.",
          definicion: {
            name: "buscar_pull_requests",
            input_schema: {
              properties: {
                q: {
                  type: "string"
                },
                estado: {
                  default: "",
                  type: "string"
                }
              },
              required: [
                "q"
              ],
              type: "object"
            },
            description: "Busca en el repositorio."
          },
          texto: '{"name":"buscar_pull_requests","input_schema":{"properties":{"q":{"type":"string"},"estado":{"default":"","type":"string"}},"required":["q"],"type":"object"},"description":"Busca en el repositorio."}',
          tokens_o200k: 47
        }
      ],
      clara: [
        {
          nombre: "buscar_issues",
          descripcion: "Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones.\nÚsala para saber si alguien ya reportó un problema o pidió una función.\nNo sirve para saber si un error ya se corrigió: para eso usa buscar_pull_requests.",
          definicion: {
            name: "buscar_issues",
            input_schema: {
              properties: {
                consulta: {
                  type: "string"
                },
                estado: {
                  default: "todos",
                  enum: [
                    "abierto",
                    "cerrado",
                    "todos"
                  ],
                  type: "string"
                }
              },
              required: [
                "consulta"
              ],
              type: "object"
            },
            description: "Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones.\nÚsala para saber si alguien ya reportó un problema o pidió una función.\nNo sirve para saber si un error ya se corrigió: para eso usa buscar_pull_requests."
          },
          texto: '{"name":"buscar_issues","input_schema":{"properties":{"consulta":{"type":"string"},"estado":{"default":"todos","enum":["abierto","cerrado","todos"],"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones.\\nÚsala para saber si alguien ya reportó un problema o pidió una función.\\nNo sirve para saber si un error ya se corrigió: para eso usa buscar_pull_requests."}',
          tokens_o200k: 113
        },
        {
          nombre: "buscar_pull_requests",
          descripcion: "Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\nUn arreglo existe cuando su pull request está fusionado.",
          definicion: {
            name: "buscar_pull_requests",
            input_schema: {
              properties: {
                consulta: {
                  type: "string"
                },
                estado: {
                  default: "todos",
                  enum: [
                    "abierto",
                    "fusionado",
                    "todos"
                  ],
                  type: "string"
                }
              },
              required: [
                "consulta"
              ],
              type: "object"
            },
            description: "Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\nUn arreglo existe cuando su pull request está fusionado."
          },
          texto: '{"name":"buscar_pull_requests","input_schema":{"properties":{"consulta":{"type":"string"},"estado":{"default":"todos","enum":["abierto","fusionado","todos"],"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\\nUn arreglo existe cuando su pull request está fusionado."}',
          tokens_o200k: 109
        }
      ]
    },
    catalogo: [
      {
        nombre: "buscar_issues",
        escritura: false,
        texto: '{"name":"buscar_issues","input_schema":{"properties":{"consulta":{"type":"string"},"estado":{"default":"todos","enum":["abierto","cerrado","todos"],"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca issues del repositorio de FotoNube: los reportes de errores y los pedidos de funciones.\\nÚsala para saber si alguien ya reportó un problema o pidió una función.\\nNo sirve para saber si un error ya se corrigió: para eso usa buscar_pull_requests."}',
        tokens_o200k: 113
      },
      {
        nombre: "buscar_pull_requests",
        escritura: false,
        texto: '{"name":"buscar_pull_requests","input_schema":{"properties":{"consulta":{"type":"string"},"estado":{"default":"todos","enum":["abierto","fusionado","todos"],"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\\nUn arreglo existe cuando su pull request está fusionado."}',
        tokens_o200k: 109
      },
      {
        nombre: "ver_issue",
        escritura: false,
        texto: '{"name":"ver_issue","input_schema":{"properties":{"numero_issue":{"type":"integer"}},"required":["numero_issue"],"type":"object"},"description":"Muestra un issue completo de FotoNube: su descripción, sus etiquetas y sus comentarios."}',
        tokens_o200k: 52
      },
      {
        nombre: "ver_pull_request",
        escritura: false,
        texto: '{"name":"ver_pull_request","input_schema":{"properties":{"numero_pr":{"type":"integer"}},"required":["numero_pr"],"type":"object"},"description":"Muestra un pull request de FotoNube: su descripción, sus archivos cambiados y su revisión."}',
        tokens_o200k: 55
      },
      {
        nombre: "buscar_commits",
        escritura: false,
        texto: '{"name":"buscar_commits","input_schema":{"properties":{"consulta":{"type":"string"},"rama":{"default":"main","type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca commits por las palabras de su mensaje, en una rama del repositorio."}',
        tokens_o200k: 59
      },
      {
        nombre: "leer_archivo",
        escritura: false,
        texto: '{"name":"leer_archivo","input_schema":{"properties":{"ruta":{"type":"string"},"rama":{"default":"main","type":"string"}},"required":["ruta"],"type":"object"},"description":"Lee un archivo del repositorio, como app/visor.py. Devuelve como máximo 200 líneas."}',
        tokens_o200k: 64
      },
      {
        nombre: "buscar_en_codigo",
        escritura: false,
        texto: '{"name":"buscar_en_codigo","input_schema":{"properties":{"texto":{"type":"string"},"extension":{"default":"","type":"string"}},"required":["texto"],"type":"object"},"description":"Busca un texto en el código del repositorio. Devuelve la ruta y la línea de cada coincidencia."}',
        tokens_o200k: 63
      },
      {
        nombre: "listar_ramas",
        escritura: false,
        texto: '{"name":"listar_ramas","input_schema":{"properties":{},"type":"object"},"description":"Lista las ramas del repositorio, con la fecha de su último commit."}',
        tokens_o200k: 37
      },
      {
        nombre: "estado_pruebas",
        escritura: false,
        texto: '{"name":"estado_pruebas","input_schema":{"properties":{"rama":{"default":"main","type":"string"}},"type":"object"},"description":"Dice si las pruebas automáticas pasan en una rama, y cuáles fallan."}',
        tokens_o200k: 48
      },
      {
        nombre: "ver_registro_pruebas",
        escritura: false,
        texto: '{"name":"ver_registro_pruebas","input_schema":{"properties":{"id_ejecucion":{"type":"integer"},"lineas":{"default":50,"type":"integer"}},"required":["id_ejecucion"],"type":"object"},"description":"Muestra las últimas líneas del registro de una ejecución de las pruebas automáticas."}',
        tokens_o200k: 69
      },
      {
        nombre: "listar_versiones",
        escritura: false,
        texto: '{"name":"listar_versiones","input_schema":{"properties":{"limite":{"default":5,"type":"integer"}},"type":"object"},"description":"Lista las versiones publicadas de la app, de la más reciente a la más antigua."}',
        tokens_o200k: 50
      },
      {
        nombre: "version_instalada",
        escritura: false,
        texto: '{"name":"version_instalada","input_schema":{"properties":{"paquete":{"type":"string"}},"required":["paquete"],"type":"object"},"description":"Devuelve la versión instalada de un paquete de FotoNube."}',
        tokens_o200k: 47
      },
      {
        nombre: "ultima_version",
        escritura: false,
        texto: '{"name":"ultima_version","input_schema":{"properties":{"paquete":{"type":"string"}},"required":["paquete"],"type":"object"},"description":"Devuelve la última versión publicada de un paquete."}',
        tokens_o200k: 43
      },
      {
        nombre: "buscar_documentacion",
        escritura: false,
        texto: '{"name":"buscar_documentacion","input_schema":{"properties":{"consulta":{"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca en la documentación interna del equipo de FotoNube. Devuelve el título y un resumen de cada página."}',
        tokens_o200k: 55
      },
      {
        nombre: "crear_issue",
        escritura: true,
        texto: '{"name":"crear_issue","input_schema":{"properties":{"titulo":{"type":"string"},"descripcion":{"type":"string"},"etiquetas":{"anyOf":[{"items":{"type":"string"},"type":"array"},{"type":"null"}],"default":null}},"required":["titulo","descripcion"],"type":"object"},"description":"Crea un issue nuevo en el repositorio de FotoNube. Úsala solo si nadie reportó ya el problema."}',
        tokens_o200k: 95
      },
      {
        nombre: "comentar_issue",
        escritura: true,
        texto: '{"name":"comentar_issue","input_schema":{"properties":{"numero_issue":{"type":"integer"},"comentario":{"type":"string"}},"required":["numero_issue","comentario"],"type":"object"},"description":"Agrega un comentario a un issue. Todo el equipo lo ve."}',
        tokens_o200k: 59
      },
      {
        nombre: "asignar_issue",
        escritura: true,
        texto: '{"name":"asignar_issue","input_schema":{"properties":{"numero_issue":{"type":"integer"},"persona":{"type":"string"}},"required":["numero_issue","persona"],"type":"object"},"description":"Asigna un issue a una persona del equipo, por su usuario."}',
        tokens_o200k: 58
      },
      {
        nombre: "etiquetar_issue",
        escritura: true,
        texto: '{"name":"etiquetar_issue","input_schema":{"properties":{"numero_issue":{"type":"integer"},"etiquetas":{"items":{"type":"string"},"type":"array"}},"required":["numero_issue","etiquetas"],"type":"object"},"description":"Agrega etiquetas a un issue, como «error» o «móvil»."}',
        tokens_o200k: 72
      },
      {
        nombre: "cerrar_issue",
        escritura: true,
        texto: '{"name":"cerrar_issue","input_schema":{"properties":{"numero_issue":{"type":"integer"},"motivo":{"enum":["resuelto","duplicado","no_se_reproduce"],"type":"string"}},"required":["numero_issue","motivo"],"type":"object"},"description":"Cierra un issue con su motivo. Se puede reabrir."}',
        tokens_o200k: 73
      },
      {
        nombre: "fusionar_pull_request",
        escritura: true,
        texto: '{"name":"fusionar_pull_request","input_schema":{"properties":{"numero_pr":{"type":"integer"},"metodo":{"default":"squash","enum":["merge","squash","rebase"],"type":"string"}},"required":["numero_pr"],"type":"object"},"description":"Fusiona un pull request aprobado en la rama principal. No se puede deshacer sin otro pull request."}',
        tokens_o200k: 82
      }
    ],
    cuentas: {
      "2": {
        tokens_o200k: 222,
        costo_por_llamada_usd: 222e-7,
        costo_mil_llamadas_usd: 0.0222
      },
      "5": {
        tokens_o200k: 388,
        costo_por_llamada_usd: 388e-7,
        costo_mil_llamadas_usd: 0.0388
      },
      "20": {
        tokens_o200k: 1303,
        costo_por_llamada_usd: 1303e-7,
        costo_mil_llamadas_usd: 0.1303
      }
    },
    resultados: {
      "buscar_pull_requests(visor de fotos, fusionado)": "#238 El visor de fotos carga las imágenes grandes por partes (fusionado, 2026-11-05)\n#236 Zoom con dos dedos en el visor de fotos (fusionado, 2026-10-28)",
      "buscar_pull_requests(visor de fotos, merged)": "No encontré resultados sobre «visor de fotos» con estado «merged».",
      "buscar_issues(modo oscuro, todos)": "#235 Pedido: modo oscuro en toda la app (abierto)"
    },
    fallas_simuladas: [
      {
        id: "error",
        titulo: "Un error",
        pedido: "¿Hay issues abiertos sobre la sincronización con la nube?",
        latencia_s: 0,
        mensajes: [
          {
            tipo: "human",
            texto: "¿Hay issues abiertos sobre la sincronización con la nube?"
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_issues",
                args: {
                  consulta: "sincronización nube",
                  estado: "abierto"
                },
                id: "sim-1"
              }
            ],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          },
          {
            tipo: "tool",
            texto: "buscar_issues falló (ConnectionError). Informa el error al usuario. No inventes un resultado.",
            tool_call_id: "sim-1",
            status: "error",
            nombre: "buscar_issues"
          },
          {
            tipo: "ai",
            texto: "No pude consultar los issues: el servidor del repositorio no respondió. Intenta de nuevo en unos minutos.",
            llamadas: [],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          }
        ],
        modo: "simulado"
      },
      {
        id: "demora",
        titulo: "Una demora",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        latencia_s: 3.02,
        mensajes: [
          {
            tipo: "human",
            texto: "¿Qué cambios ya fusionados tocaron el visor de fotos?"
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_pull_requests",
                args: {
                  consulta: "visor de fotos",
                  estado: "fusionado"
                },
                id: "sim-2"
              }
            ],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          },
          {
            tipo: "tool",
            texto: "buscar_pull_requests no respondió a tiempo (TimeoutError). Informa la demora al usuario. No inventes un resultado.",
            tool_call_id: "sim-2",
            status: "error",
            nombre: "buscar_pull_requests"
          },
          {
            tipo: "ai",
            texto: "La búsqueda de pull requests no respondió a tiempo. No puedo confirmar qué cambios tocaron el visor.",
            llamadas: [],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          }
        ],
        modo: "simulado"
      },
      {
        id: "enorme",
        titulo: "Un resultado enorme",
        pedido: "Muéstrame los issues cerrados.",
        latencia_s: 0.01,
        mensajes: [
          {
            tipo: "human",
            texto: "Muéstrame los issues cerrados."
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_issues",
                args: {
                  consulta: "",
                  estado: "cerrado"
                },
                id: "sim-3"
              }
            ],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          },
          {
            tipo: "tool",
            texto: "#1001 Issue cerrado número 1 (cerrado)\n#1002 Issue cerrado número 2 (cerrado)\n#1003 Issue cerrado número 3 (cerrado)\n#1004 Issue cerrado número 4 (cerrado)\n#1005 Issue cerrado número 5 (cerrado)\nMostrando 5 de 1240. Usa una consulta más precisa o filtra por estado.",
            tool_call_id: "sim-3",
            status: "success",
            nombre: "buscar_issues"
          },
          {
            tipo: "ai",
            texto: "Hay 1 240 issues cerrados; aquí van los cinco primeros. ¿Buscas uno en particular?",
            llamadas: [],
            tokens_entrada: 0,
            tokens_salida: 0,
            stop_reason: null
          }
        ],
        modo: "simulado"
      }
    ],
    decorador: {
      nombre: "buscar_pull_requests",
      descripcion: "Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\nUn arreglo existe cuando su pull request está fusionado.",
      args: {
        consulta: {
          title: "Consulta",
          type: "string"
        },
        estado: {
          default: "todos",
          enum: [
            "abierto",
            "fusionado",
            "todos"
          ],
          title: "Estado",
          type: "string"
        }
      },
      definicion: {
        name: "buscar_pull_requests",
        input_schema: {
          properties: {
            consulta: {
              type: "string"
            },
            estado: {
              default: "todos",
              enum: [
                "abierto",
                "fusionado",
                "todos"
              ],
              type: "string"
            }
          },
          required: [
            "consulta"
          ],
          type: "object"
        },
        description: "Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\nUn arreglo existe cuando su pull request está fusionado."
      },
      texto: '{"name":"buscar_pull_requests","input_schema":{"properties":{"consulta":{"type":"string"},"estado":{"default":"todos","enum":["abierto","fusionado","todos"],"type":"string"}},"required":["consulta"],"type":"object"},"description":"Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.\\nÚsala para saber si un error ya se corrigió o qué cambió en el código.\\nUn arreglo existe cuando su pull request está fusionado."}',
      tokens_o200k: 109,
      tokens_o200k_descripcion: 53,
      tokens_o200k_esquema: 41
    },
    issues: [
      {
        numero: 231,
        titulo: "La app se cierra al subir fotos desde la galería en Android 15",
        estado: "cerrado"
      },
      {
        numero: 229,
        titulo: "Las miniaturas salen borrosas en pantallas de alta resolución",
        estado: "abierto"
      },
      {
        numero: 233,
        titulo: "La sincronización con la nube se detiene con poca batería",
        estado: "abierto"
      },
      {
        numero: 235,
        titulo: "Pedido: modo oscuro en toda la app",
        estado: "abierto"
      },
      {
        numero: 240,
        titulo: "Notificaciones duplicadas al compartir un álbum",
        estado: "abierto"
      },
      {
        numero: 226,
        titulo: "El visor de fotos no gira las imágenes verticales",
        estado: "cerrado"
      }
    ],
    pull_requests: [
      {
        numero: 241,
        titulo: "Corrige el cierre al subir fotos desde la galería en Android 15",
        estado: "fusionado",
        fecha: "2026-11-12"
      },
      {
        numero: 238,
        titulo: "El visor de fotos carga las imágenes grandes por partes",
        estado: "fusionado",
        fecha: "2026-11-05"
      },
      {
        numero: 236,
        titulo: "Zoom con dos dedos en el visor de fotos",
        estado: "fusionado",
        fecha: "2026-10-28"
      },
      {
        numero: 244,
        titulo: "Modo oscuro en los ajustes",
        estado: "abierto",
        fecha: "2026-11-20"
      },
      {
        numero: 247,
        titulo: "Evita las notificaciones duplicadas al compartir un álbum",
        estado: "abierto",
        fecha: "2026-11-24"
      }
    ]
  };

  // ../ejemplos/datos/llamadas_reales_s5.json
  var llamadas_reales_s5_default = {
    conteos: {
      modelo: "claude-haiku-5-5",
      fecha: "2026-11-29",
      sin_herramientas: 93,
      acumulado: [
        587,
        788,
        896,
        1005,
        1119,
        1243,
        1367,
        1436,
        1530,
        1663,
        1755,
        1845,
        1930,
        2038,
        2219,
        2336,
        2448,
        2582,
        2725,
        2877
      ],
      sistema_por_usar_herramientas: {
        auto: 286,
        any: 406,
        tool: 414
      },
      definiciones_catalogo: [
        {
          nombre: "buscar_issues",
          tokens: 208
        },
        {
          nombre: "buscar_pull_requests",
          tokens: 201
        },
        {
          nombre: "ver_issue",
          tokens: 108
        },
        {
          nombre: "ver_pull_request",
          tokens: 109
        },
        {
          nombre: "buscar_commits",
          tokens: 114
        },
        {
          nombre: "leer_archivo",
          tokens: 124
        },
        {
          nombre: "buscar_en_codigo",
          tokens: 124
        },
        {
          nombre: "listar_ramas",
          tokens: 69
        },
        {
          nombre: "estado_pruebas",
          tokens: 94
        },
        {
          nombre: "ver_registro_pruebas",
          tokens: 133
        },
        {
          nombre: "listar_versiones",
          tokens: 92
        },
        {
          nombre: "version_instalada",
          tokens: 90
        },
        {
          nombre: "ultima_version",
          tokens: 85
        },
        {
          nombre: "buscar_documentacion",
          tokens: 108
        },
        {
          nombre: "crear_issue",
          tokens: 181
        },
        {
          nombre: "comentar_issue",
          tokens: 117
        },
        {
          nombre: "asignar_issue",
          tokens: 112
        },
        {
          nombre: "etiquetar_issue",
          tokens: 134
        },
        {
          nombre: "cerrar_issue",
          tokens: 143
        },
        {
          nombre: "fusionar_pull_request",
          tokens: 152
        }
      ],
      dos_claras: 695,
      dos_vagas: 473,
      por_numero: {
        "2": 695,
        "5": 1026,
        "20": 2784
      }
    },
    modelo: "claude-haiku-5-5",
    fecha: "2026-11-29",
    modo: "en_vivo",
    parametros: {
      max_tokens: 512,
      timeout: 60,
      max_retries: 2
    },
    instrucciones: "Eres el asistente de desarrollo de FotoNube, una app de fotos. Usa las herramientas para consultar el repositorio. Responde en una o dos oraciones.",
    dos_descripciones: [
      {
        etiqueta: "vaga",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 1,
        fecha: "2026-11-29T23:03:08",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor de fotos",
              estado: "merged"
            },
            id: "toolu_01TgbhW3wTgYtqH7JKZXWMkL"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor",
              estado: "merged"
            },
            id: "toolu_011fJQJhtY5Xv5ACBrQZar16"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 566,
        tokens_salida: 155,
        costo_usd: 1341e-7,
        latencia_s: 1.27
      },
      {
        etiqueta: "vaga",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 2,
        fecha: "2026-11-29T23:03:09",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor de fotos",
              estado: "merged"
            },
            id: "toolu_01CYNCYNhFQkX3DbD6Nk22in"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor",
              estado: "merged"
            },
            id: "toolu_01EHkPsKhuSHabP4W4ysw3Z2"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 566,
        tokens_salida: 155,
        costo_usd: 1341e-7,
        latencia_s: 1.33
      },
      {
        etiqueta: "vaga",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 3,
        fecha: "2026-11-29T23:03:11",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor de fotos",
              estado: "merged"
            },
            id: "toolu_01Ffjhf5bYpb7xohHNq3Z5CX"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor",
              estado: "merged"
            },
            id: "toolu_01Vwpp24DGZ3N9pkFaKAAhQv"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "viewer",
              estado: "merged"
            },
            id: "toolu_01PTYsG5nAg3cZXiQ6a28v7h"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 566,
        tokens_salida: 316,
        costo_usd: 2146e-7,
        latencia_s: 1.76
      },
      {
        etiqueta: "vaga",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 4,
        fecha: "2026-11-29T23:03:12",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor de fotos",
              estado: "merged"
            },
            id: "toolu_01LQw28z5ggopEkZLkqEq8ep"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor",
              estado: "merged"
            },
            id: "toolu_011zTUXkQBMHFSaN36H7yUqS"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 566,
        tokens_salida: 155,
        costo_usd: 1341e-7,
        latencia_s: 1.1
      },
      {
        etiqueta: "vaga",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 5,
        fecha: "2026-11-29T23:03:14",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              q: "visor de fotos",
              estado: "merged"
            },
            id: "toolu_01TTzinGK826bnZtHFbeFdVJ"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "viewer",
              estado: "merged"
            },
            id: "toolu_01YRCRYLs3yhpWAVs81T3f1R"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 566,
        tokens_salida: 261,
        costo_usd: 1871e-7,
        latencia_s: 2.2
      },
      {
        etiqueta: "clara",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 1,
        fecha: "2026-11-29T23:03:15",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "visor de fotos",
              estado: "fusionado"
            },
            id: "toolu_01VsXM7ksjspcJNWzLvkZ2Ea"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 788,
        tokens_salida: 85,
        costo_usd: 1213e-7,
        latencia_s: 1.1
      },
      {
        etiqueta: "clara",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 2,
        fecha: "2026-11-29T23:03:16",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "visor de fotos",
              estado: "fusionado"
            },
            id: "toolu_01SdTmdxVJKJ8Voxapyed8Tz"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 788,
        tokens_salida: 85,
        costo_usd: 1213e-7,
        latencia_s: 0.66
      },
      {
        etiqueta: "clara",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 3,
        fecha: "2026-11-29T23:03:16",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "visor de fotos",
              estado: "fusionado"
            },
            id: "toolu_01MUHKeiB5SdEr5xPctZUeJE"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 788,
        tokens_salida: 85,
        costo_usd: 1213e-7,
        latencia_s: 0.67
      },
      {
        etiqueta: "clara",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 4,
        fecha: "2026-11-29T23:04:34",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "visor de fotos",
              estado: "fusionado"
            },
            id: "toolu_01VYQ26A4QsgMCdoUFM1M5it"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 788,
        tokens_salida: 85,
        costo_usd: 1213e-7,
        latencia_s: 78.01
      },
      {
        etiqueta: "clara",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        intento: 5,
        fecha: "2026-11-29T23:04:35",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "visor de fotos",
              estado: "fusionado"
            },
            id: "toolu_01FM9gCuWkZgYKdfGHbEqsV5"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 788,
        tokens_salida: 85,
        costo_usd: 1213e-7,
        latencia_s: 0.67
      }
    ],
    ambiguo: [
      {
        etiqueta: "vaga",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 1,
        fecha: "2026-11-29T23:04:37",
        llamadas: [
          {
            name: "buscar_issues",
            args: {
              q: "cierre al subir fotos desde la galería"
            },
            id: "toolu_01JAybP7EatuHicbsSCwGjeN"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "cierre al subir fotos desde la galería"
            },
            id: "toolu_01VDNSkuNybMLFi2sDhtW3jQ"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 569,
        tokens_salida: 170,
        costo_usd: 1419e-7,
        latencia_s: 1.75
      },
      {
        etiqueta: "vaga",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 2,
        fecha: "2026-11-29T23:04:38",
        llamadas: [
          {
            name: "buscar_issues",
            args: {
              q: "cierre app subir fotos galería"
            },
            id: "toolu_01Di77arZDZK4STqoTuX3t7G"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "cierre app subir fotos galería"
            },
            id: "toolu_011Pe7P5UALSVEktP1X2YLNr"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 569,
        tokens_salida: 159,
        costo_usd: 1364e-7,
        latencia_s: 1.14
      },
      {
        etiqueta: "vaga",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 3,
        fecha: "2026-11-29T23:04:39",
        llamadas: [
          {
            name: "buscar_issues",
            args: {
              q: "cierre al subir fotos desde la galería"
            },
            id: "toolu_01NMknQtwq7dQp3Uw5R5XJmv"
          },
          {
            name: "buscar_pull_requests",
            args: {
              q: "cierre al subir fotos desde la galería"
            },
            id: "toolu_01J6GdfaGJP5mKotiFXrfVxZ"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 569,
        tokens_salida: 171,
        costo_usd: 1424e-7,
        latencia_s: 1.33
      },
      {
        etiqueta: "clara",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 1,
        fecha: "2026-11-29T23:04:40",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "cierre al subir fotos desde la galería",
              estado: "fusionado"
            },
            id: "toolu_01QuawEWr47JSaXX5sb8zhDi"
          },
          {
            name: "buscar_issues",
            args: {
              consulta: "cierre al subir fotos desde la galería"
            },
            id: "toolu_01LoRL8i6FzasTLtvDDunMrV"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 791,
        tokens_salida: 155,
        costo_usd: 1566e-7,
        latencia_s: 0.92
      },
      {
        etiqueta: "clara",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 2,
        fecha: "2026-11-29T23:04:41",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "cierre al subir fotos desde la galería",
              estado: "fusionado"
            },
            id: "toolu_01VK5XPr9a2m5Jn74qDm9ERr"
          },
          {
            name: "buscar_issues",
            args: {
              consulta: "cierre al subir fotos desde la galería"
            },
            id: "toolu_012uaet5RyPvfHEDAv7ZAoYX"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 791,
        tokens_salida: 155,
        costo_usd: 1566e-7,
        latencia_s: 0.85
      },
      {
        etiqueta: "clara",
        pedido: "¿Ya se corrigió el cierre de la app al subir fotos desde la galería?",
        intento: 3,
        fecha: "2026-11-29T23:04:42",
        llamadas: [
          {
            name: "buscar_pull_requests",
            args: {
              consulta: "cierre al subir fotos desde la galería",
              estado: "todos"
            },
            id: "toolu_01NjaWXRuzpLYcn14zsa5rWY"
          },
          {
            name: "buscar_issues",
            args: {
              consulta: "cierre al subir fotos desde la galería",
              estado: "todos"
            },
            id: "toolu_016k3qeS1qw2NvhFTDJFCpgn"
          }
        ],
        texto: "",
        stop_reason: "tool_use",
        tokens_entrada: 791,
        tokens_salida: 176,
        costo_usd: 1671e-7,
        latencia_s: 1.06
      }
    ],
    varias: {
      etiqueta: "auto",
      pedido: "Busca todo lo que haya sobre el modo oscuro.",
      intento: 1,
      fecha: "2026-11-29T23:04:43",
      llamadas: [
        {
          name: "buscar_issues",
          args: {
            consulta: "modo oscuro"
          },
          id: "toolu_01Y9eHa5GeJzFReKkG6zMmQ5"
        },
        {
          name: "buscar_pull_requests",
          args: {
            consulta: "modo oscuro"
          },
          id: "toolu_01MyUiLWR3JFKuwtXdTF6AMz"
        }
      ],
      texto: "",
      stop_reason: "tool_use",
      tokens_entrada: 783,
      tokens_salida: 114,
      costo_usd: 1353e-7,
      latencia_s: 0.85
    },
    sin_paralelo: {
      etiqueta: "parallel_tool_calls=False",
      pedido: "Busca todo lo que haya sobre el modo oscuro.",
      intento: 1,
      fecha: "2026-11-29T23:04:44",
      llamadas: [
        {
          name: "buscar_issues",
          args: {
            consulta: "modo oscuro"
          },
          id: "toolu_017nutM6D8MLTxXrc55aUpAp"
        }
      ],
      texto: "",
      stop_reason: "tool_use",
      tokens_entrada: 783,
      tokens_salida: 55,
      costo_usd: 1058e-7,
      latencia_s: 0.7
    },
    ninguna: {
      etiqueta: "auto",
      pedido: "¿Qué es un pull request?",
      intento: 1,
      fecha: "2026-11-29T23:04:45",
      llamadas: [],
      texto: "Un pull request es una propuesta de cambios en el código de un repositorio, que otras personas revisan antes de integrarla (fusionarla) al proyecto. En FotoNube, un arreglo de un error existe cuando su pull request ya está fusionado.",
      stop_reason: "end_turn",
      tokens_entrada: 773,
      tokens_salida: 151,
      costo_usd: 1528e-7,
      latencia_s: 1.48
    },
    tool_choice_any: {
      etiqueta: "tool_choice=any",
      pedido: "¿Qué es un pull request?",
      intento: 1,
      fecha: "2026-11-29T23:04:46",
      llamadas: [
        {
          name: "buscar_pull_requests",
          args: {
            consulta: "pull request"
          },
          id: "toolu_01UxQxJ8dUoUAmXWiTZyLXUq"
        }
      ],
      texto: "",
      stop_reason: "tool_use",
      tokens_entrada: 893,
      tokens_salida: 47,
      costo_usd: 1128e-7,
      latencia_s: 0.97
    },
    tool_choice_tool: {
      etiqueta: "tool_choice=buscar_issues",
      pedido: "¿Qué es un pull request?",
      intento: 1,
      fecha: "2026-11-29T23:04:47",
      llamadas: [
        {
          name: "buscar_issues",
          args: {
            consulta: "pull request"
          },
          id: "toolu_01Xh7Ev46YE6g7qmR4VK8gZd"
        }
      ],
      texto: "",
      stop_reason: "tool_use",
      tokens_entrada: 901,
      tokens_salida: 36,
      costo_usd: 1081e-7,
      latencia_s: 1.11
    },
    estricto: {
      etiqueta: "strict=True",
      pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
      intento: 1,
      fecha: "2026-11-29T23:04:49",
      llamadas: [
        {
          name: "buscar_pull_requests",
          args: {
            consulta: "visor de fotos",
            estado: "fusionado"
          },
          id: "toolu_01MY1gRRJZXNCcBnjMRpVQ8G"
        }
      ],
      texto: "",
      stop_reason: "tool_use",
      tokens_entrada: 816,
      tokens_salida: 85,
      costo_usd: 1241e-7,
      latencia_s: 2.04
    },
    traza: {
      pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
      latencia_s: 2.61,
      mensajes: [
        {
          tipo: "human",
          texto: "¿Qué cambios ya fusionados tocaron el visor de fotos?"
        },
        {
          tipo: "ai",
          texto: "",
          llamadas: [
            {
              name: "buscar_pull_requests",
              args: {
                consulta: "visor de fotos",
                estado: "fusionado"
              },
              id: "toolu_01GMjAmVTJ1Hy2ywyVqZHqou"
            }
          ],
          tokens_entrada: 788,
          tokens_salida: 85,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "#238 El visor de fotos carga las imágenes grandes por partes (fusionado, 2026-11-05)\n#236 Zoom con dos dedos en el visor de fotos (fusionado, 2026-10-28)",
          tool_call_id: "toolu_01GMjAmVTJ1Hy2ywyVqZHqou",
          status: "success",
          nombre: "buscar_pull_requests"
        },
        {
          tipo: "ai",
          texto: "Dos cambios fusionados tocaron el visor de fotos: el #238, que carga las imágenes grandes por partes (5 de noviembre de 2026), y el #236, que agregó zoom con dos dedos (28 de octubre de 2026).",
          llamadas: [],
          tokens_entrada: 951,
          tokens_salida: 112,
          stop_reason: "end_turn"
        }
      ]
    },
    error_util: {
      pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
      mensajes: [
        {
          tipo: "human",
          texto: "¿Qué cambios ya fusionados tocaron el visor de fotos?"
        },
        {
          tipo: "ai",
          texto: "",
          llamadas: [
            {
              name: "buscar_pull_requests",
              args: {
                q: "visor de fotos",
                estado: "merged"
              },
              id: "toolu_01A6mFf5WypiR2dxDkYA4jge"
            },
            {
              name: "buscar_pull_requests",
              args: {
                q: "visor",
                estado: "merged"
              },
              id: "toolu_01JJQogVW72VQvp1ePdaapA6"
            }
          ],
          tokens_entrada: 566,
          tokens_salida: 155,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "buscar_pull_requests rechazó los argumentos: estado debe ser «abierto», «fusionado» o «todos». Recibí «merged». Corrige los argumentos y vuelve a intentarlo.",
          tool_call_id: "toolu_01A6mFf5WypiR2dxDkYA4jge",
          status: "error",
          nombre: "buscar_pull_requests"
        },
        {
          tipo: "tool",
          texto: "buscar_pull_requests rechazó los argumentos: estado debe ser «abierto», «fusionado» o «todos». Recibí «merged». Corrige los argumentos y vuelve a intentarlo.",
          tool_call_id: "toolu_01JJQogVW72VQvp1ePdaapA6",
          status: "error",
          nombre: "buscar_pull_requests"
        },
        {
          tipo: "ai",
          texto: "Corrijo el valor del filtro de estado a «fusionado» y repito la búsqueda.",
          llamadas: [
            {
              name: "buscar_pull_requests",
              args: {
                q: "visor de fotos",
                estado: "fusionado"
              },
              id: "toolu_01PRsAtNqTGpbkX6tUGcgFYY"
            },
            {
              name: "buscar_pull_requests",
              args: {
                q: "visor",
                estado: "fusionado"
              },
              id: "toolu_01789w1okmFqznxubZLo9nMD"
            }
          ],
          tokens_entrada: 929,
          tokens_salida: 192,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "#238 El visor de fotos carga las imágenes grandes por partes (fusionado, 2026-11-05)\n#236 Zoom con dos dedos en el visor de fotos (fusionado, 2026-10-28)",
          tool_call_id: "toolu_01PRsAtNqTGpbkX6tUGcgFYY",
          status: "success",
          nombre: "buscar_pull_requests"
        },
        {
          tipo: "tool",
          texto: "#238 El visor de fotos carga las imágenes grandes por partes (fusionado, 2026-11-05)\n#236 Zoom con dos dedos en el visor de fotos (fusionado, 2026-10-28)",
          tool_call_id: "toolu_01789w1okmFqznxubZLo9nMD",
          status: "success",
          nombre: "buscar_pull_requests"
        },
        {
          tipo: "ai",
          texto: "Dos cambios fusionados tocaron el visor de fotos: el #238, que carga las imágenes grandes por partes (2026-11-05), y el #236, que añade zoom con dos dedos (2026-10-28).",
          llamadas: [],
          tokens_entrada: 1335,
          tokens_salida: 75,
          stop_reason: "end_turn"
        }
      ]
    },
    fallas: [
      {
        id: "error",
        titulo: "Un error",
        pedido: "¿Hay issues abiertos sobre la sincronización con la nube?",
        latencia_s: 1.81,
        mensajes: [
          {
            tipo: "human",
            texto: "¿Hay issues abiertos sobre la sincronización con la nube?"
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_issues",
                args: {
                  consulta: "sincronización con la nube",
                  estado: "abierto"
                },
                id: "toolu_014TAC93dRTKnS5YP6dX3FxT"
              }
            ],
            tokens_entrada: 722,
            tokens_salida: 83,
            stop_reason: "tool_use"
          },
          {
            tipo: "tool",
            texto: "buscar_issues falló (ConnectionError). Informa el error al usuario. No inventes un resultado.",
            tool_call_id: "toolu_014TAC93dRTKnS5YP6dX3FxT",
            status: "error",
            nombre: "buscar_issues"
          },
          {
            tipo: "ai",
            texto: "No pude consultar los issues porque la búsqueda devolvió un error de conexión, así que no puedo confirmar si hay issues abiertos sobre la sincronización con la nube. Si quieres, puedo volver a intentarlo.",
            llamadas: [],
            tokens_entrada: 851,
            tokens_salida: 146,
            stop_reason: "end_turn"
          }
        ],
        modo: "en_vivo"
      },
      {
        id: "demora",
        titulo: "Una demora",
        pedido: "¿Qué cambios ya fusionados tocaron el visor de fotos?",
        latencia_s: 8.75,
        mensajes: [
          {
            tipo: "human",
            texto: "¿Qué cambios ya fusionados tocaron el visor de fotos?"
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_pull_requests",
                args: {
                  consulta: "visor de fotos",
                  estado: "fusionado"
                },
                id: "toolu_019dnyJA41KmvsjWXGbxVrUy"
              }
            ],
            tokens_entrada: 736,
            tokens_salida: 85,
            stop_reason: "tool_use"
          },
          {
            tipo: "tool",
            texto: "buscar_pull_requests no respondió a tiempo (TimeoutError). Informa la demora al usuario. No inventes un resultado.",
            tool_call_id: "toolu_019dnyJA41KmvsjWXGbxVrUy",
            status: "error",
            nombre: "buscar_pull_requests"
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_pull_requests",
                args: {
                  consulta: "visor de fotos",
                  estado: "fusionado"
                },
                id: "toolu_019xEXY5brLnjAoWz9ZjeJ8t"
              }
            ],
            tokens_entrada: 878,
            tokens_salida: 149,
            stop_reason: "tool_use"
          },
          {
            tipo: "tool",
            texto: "buscar_pull_requests no respondió a tiempo (TimeoutError). Informa la demora al usuario. No inventes un resultado.",
            tool_call_id: "toolu_019xEXY5brLnjAoWz9ZjeJ8t",
            status: "error",
            nombre: "buscar_pull_requests"
          },
          {
            tipo: "ai",
            texto: "No pude consultar los pull requests fusionados sobre el visor de fotos porque la búsqueda agotó el tiempo de espera dos veces. Puedo volver a intentarlo más tarde, o puedes revisar directamente la lista de PR fusionados del repositorio.",
            llamadas: [],
            tokens_entrada: 1084,
            tokens_salida: 94,
            stop_reason: "end_turn"
          }
        ],
        modo: "en_vivo"
      },
      {
        id: "enorme",
        titulo: "Un resultado enorme",
        pedido: "Muéstrame los issues cerrados.",
        latencia_s: 2.86,
        mensajes: [
          {
            tipo: "human",
            texto: "Muéstrame los issues cerrados."
          },
          {
            tipo: "ai",
            texto: "",
            llamadas: [
              {
                name: "buscar_issues",
                args: {
                  consulta: "*",
                  estado: "cerrado"
                },
                id: "toolu_01FmZVmipjshNQjMX4sVYakZ"
              }
            ],
            tokens_entrada: 712,
            tokens_salida: 77,
            stop_reason: "tool_use"
          },
          {
            tipo: "tool",
            texto: "#1001 Issue cerrado número 1 (cerrado)\n#1002 Issue cerrado número 2 (cerrado)\n#1003 Issue cerrado número 3 (cerrado)\n#1004 Issue cerrado número 4 (cerrado)\n#1005 Issue cerrado número 5 (cerrado)\nMostrando 5 de 1240. Usa una consulta más precisa o filtra por estado.",
            tool_call_id: "toolu_01FmZVmipjshNQjMX4sVYakZ",
            status: "success",
            nombre: "buscar_issues"
          },
          {
            tipo: "ai",
            texto: 'Encontré 1240 issues cerrados, pero la búsqueda solo devolvió los primeros 5: #1001 a #1005, con títulos genéricos ("Issue cerrado número 1–5"). Si me das una palabra clave o un tema, busco issues cerrados más específicos.',
            llamadas: [],
            tokens_entrada: 936,
            tokens_salida: 182,
            stop_reason: "end_turn"
          }
        ],
        modo: "en_vivo"
      }
    ],
    total: {
      tokens_entrada: 26287,
      tokens_salida: 4376,
      costo_usd: 48167e-7
    }
  };

  // ../ejemplos/datos/mcp_s5.json
  var mcp_s5_default = {
    fecha: "2026-11-29",
    modo: "en_vivo",
    modelo: "claude-haiku-5-5",
    instrucciones: "Eres el asistente de soporte de FotoNube, una app de fotos. Usa las herramientas para consultar y atender los tickets. Responde en una o dos oraciones.",
    aviso_beta: [
      "`langchain.mcp` is in beta. It is actively being worked on, so the API may change."
    ],
    permisos: {
      buscar_tickets: {
        permiso: "lectura",
        riesgo: "bajo",
        razon: "Solo consulta: no cambia nada."
      },
      comentar_ticket: {
        permiso: "escritura",
        riesgo: "medio",
        razon: "Agrega texto que el cliente ve. Se puede borrar, pero el cliente ya pudo leerlo."
      },
      borrar_ticket: {
        permiso: "escritura",
        riesgo: "alto",
        razon: "Borra el ticket y su historial. No se puede deshacer."
      }
    },
    versiones: {
      langchain: "1.5.0",
      "langchain-core": "1.8.0",
      langgraph: "1.2.22",
      fastmcp: "4.2.6",
      mcp: "2.3.0"
    },
    herramientas: [
      {
        nombre: "buscar_tickets",
        descripcion: "Busca tickets de soporte de FotoNube por texto y estado. Devuelve su id, su título y su estado.",
        args: {
          texto: {
            type: "string"
          },
          estado: {
            default: "abierto",
            enum: [
              "abierto",
              "cerrado",
              "todos"
            ],
            type: "string"
          }
        },
        anotaciones: {
          read_only_hint: true,
          open_world_hint: false
        },
        permiso: "lectura",
        riesgo: "bajo",
        razon: "Solo consulta: no cambia nada."
      },
      {
        nombre: "comentar_ticket",
        descripcion: "Agrega un comentario a un ticket de soporte, como T-102. El cliente ve el comentario.",
        args: {
          id_ticket: {
            type: "string"
          },
          comentario: {
            type: "string"
          }
        },
        anotaciones: {
          read_only_hint: false,
          destructive_hint: false,
          open_world_hint: false
        },
        permiso: "escritura",
        riesgo: "medio",
        razon: "Agrega texto que el cliente ve. Se puede borrar, pero el cliente ya pudo leerlo."
      },
      {
        nombre: "borrar_ticket",
        descripcion: "Borra un ticket de soporte y su historial. No se puede deshacer.",
        args: {
          id_ticket: {
            type: "string"
          }
        },
        anotaciones: {
          read_only_hint: false,
          destructive_hint: true,
          idempotent_hint: true,
          open_world_hint: false
        },
        permiso: "escritura",
        riesgo: "alto",
        razon: "Borra el ticket y su historial. No se puede deshacer."
      }
    ],
    solo_lectura: [
      "buscar_tickets"
    ],
    traza_leer: {
      pedido: "¿Qué tickets abiertos hay sobre la subida de fotos?",
      herramientas: [
        "buscar_tickets",
        "comentar_ticket",
        "borrar_ticket"
      ],
      latencia_s: 2.02,
      mensajes: [
        {
          tipo: "human",
          texto: "¿Qué tickets abiertos hay sobre la subida de fotos?"
        },
        {
          tipo: "ai",
          texto: "",
          llamadas: [
            {
              name: "buscar_tickets",
              args: {
                texto: "subida de fotos",
                estado: "abierto"
              },
              id: "toolu_01Gt5zETBHebH7fKvVozEAQX"
            }
          ],
          tokens_entrada: 779,
          tokens_salida: 81,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "T-105: La subida de fotos se detiene con poca batería (abierto)",
          tool_call_id: "toolu_01Gt5zETBHebH7fKvVozEAQX",
          status: "success",
          nombre: "buscar_tickets"
        },
        {
          tipo: "ai",
          texto: 'Hay un ticket abierto sobre la subida de fotos: T-105, "La subida de fotos se detiene con poca batería".',
          llamadas: [],
          tokens_entrada: 890,
          tokens_salida: 45,
          stop_reason: "end_turn"
        }
      ]
    },
    traza_error: {
      pedido: "Comenta en el ticket T-999 que ya lo revisamos.",
      herramientas: [
        "buscar_tickets",
        "comentar_ticket",
        "borrar_ticket"
      ],
      latencia_s: 2.39,
      mensajes: [
        {
          tipo: "human",
          texto: "Comenta en el ticket T-999 que ya lo revisamos."
        },
        {
          tipo: "ai",
          texto: "",
          llamadas: [
            {
              name: "comentar_ticket",
              args: {
                id_ticket: "T-999",
                comentario: "Ya lo revisamos."
              },
              id: "toolu_01VXJ4r62xzDFSECf4c1ksBD"
            }
          ],
          tokens_entrada: 777,
          tokens_salida: 89,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "No existe el ticket T-999. Usa buscar_tickets para encontrar su id, con el formato T-101.",
          tool_call_id: "toolu_01VXJ4r62xzDFSECf4c1ksBD",
          status: "error",
          nombre: "comentar_ticket"
        },
        {
          tipo: "ai",
          texto: "No pude comentar en el ticket T-999 porque no existe. ¿Me puedes confirmar el número correcto? Si no lo recuerdas, dime una palabra del tema del ticket y lo busco.",
          llamadas: [],
          tokens_entrada: 914,
          tokens_salida: 233,
          stop_reason: "end_turn"
        }
      ]
    },
    registro: [
      {
        t: 1796012725734e-3,
        dir: "cliente→servidor",
        msg: {
          jsonrpc: "2.0",
          id: 1,
          method: "server/discover",
          params: {
            _meta: {
              "io.modelcontextprotocol/protocolVersion": "2026-07-28",
              "io.modelcontextprotocol/clientInfo": {
                name: "fastmcp",
                version: "4.2.6"
              },
              "io.modelcontextprotocol/clientCapabilities": {
                elicitation: {
                  form: {},
                  url: {}
                }
              }
            }
          }
        }
      },
      {
        t: 1796012726053e-3,
        dir: "servidor→cliente",
        msg: {
          jsonrpc: "2.0",
          id: 1,
          result: {
            _meta: {
              "io.modelcontextprotocol/serverInfo": {
                name: "mesa-de-ayuda",
                version: "4.2.6"
              }
            },
            ttlMs: 0,
            cacheScope: "private",
            supportedVersions: [
              "2026-07-28"
            ],
            capabilities: {
              logging: {},
              prompts: {
                listChanged: true
              },
              resources: {
                subscribe: true,
                listChanged: true
              },
              tools: {
                listChanged: true
              },
              extensions: {
                "io.modelcontextprotocol/ui": {}
              }
            },
            resultType: "complete"
          }
        }
      },
      {
        t: 1796012726054e-3,
        dir: "cliente→servidor",
        msg: {
          jsonrpc: "2.0",
          id: 2,
          method: "tools/list",
          params: {
            _meta: {
              "io.modelcontextprotocol/protocolVersion": "2026-07-28",
              "io.modelcontextprotocol/clientInfo": {
                name: "fastmcp",
                version: "4.2.6"
              },
              "io.modelcontextprotocol/clientCapabilities": {
                elicitation: {
                  form: {},
                  url: {}
                }
              },
              "io.modelcontextprotocol/logLevel": "debug"
            }
          }
        }
      },
      {
        t: 1796012726118e-3,
        dir: "servidor→cliente",
        msg: {
          jsonrpc: "2.0",
          id: 2,
          result: {
            cacheScope: "private",
            resultType: "complete",
            tools: [
              {
                _meta: {
                  fastmcp: {
                    tags: []
                  }
                },
                annotations: {
                  openWorldHint: false,
                  readOnlyHint: true
                },
                description: "Busca tickets de soporte de FotoNube por texto y estado. Devuelve su id, su título y su estado.",
                inputSchema: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    texto: {
                      type: "string"
                    },
                    estado: {
                      default: "abierto",
                      enum: [
                        "abierto",
                        "cerrado",
                        "todos"
                      ],
                      type: "string"
                    }
                  },
                  required: [
                    "texto"
                  ]
                },
                name: "buscar_tickets",
                outputSchema: {
                  properties: {
                    result: {
                      type: "string"
                    }
                  },
                  required: [
                    "result"
                  ],
                  type: "object",
                  "x-fastmcp-wrap-result": true
                },
                title: "Buscar Tickets"
              },
              {
                _meta: {
                  fastmcp: {
                    tags: []
                  }
                },
                annotations: {
                  destructiveHint: false,
                  openWorldHint: false,
                  readOnlyHint: false
                },
                description: "Agrega un comentario a un ticket de soporte, como T-102. El cliente ve el comentario.",
                inputSchema: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    id_ticket: {
                      type: "string"
                    },
                    comentario: {
                      type: "string"
                    }
                  },
                  required: [
                    "id_ticket",
                    "comentario"
                  ]
                },
                name: "comentar_ticket",
                outputSchema: {
                  properties: {
                    result: {
                      type: "string"
                    }
                  },
                  required: [
                    "result"
                  ],
                  type: "object",
                  "x-fastmcp-wrap-result": true
                },
                title: "Comentar Ticket"
              },
              {
                _meta: {
                  fastmcp: {
                    tags: []
                  }
                },
                annotations: {
                  destructiveHint: true,
                  idempotentHint: true,
                  openWorldHint: false,
                  readOnlyHint: false
                },
                description: "Borra un ticket de soporte y su historial. No se puede deshacer.",
                inputSchema: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    id_ticket: {
                      type: "string"
                    }
                  },
                  required: [
                    "id_ticket"
                  ]
                },
                name: "borrar_ticket",
                outputSchema: {
                  properties: {
                    result: {
                      type: "string"
                    }
                  },
                  required: [
                    "result"
                  ],
                  type: "object",
                  "x-fastmcp-wrap-result": true
                },
                title: "Borrar Ticket"
              }
            ],
            ttlMs: 0,
            _meta: {
              "io.modelcontextprotocol/serverInfo": {
                name: "mesa-de-ayuda",
                version: "4.2.6"
              }
            }
          }
        }
      },
      {
        t: 1796012727707e-3,
        dir: "cliente→servidor",
        msg: {
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: {
            name: "buscar_tickets",
            arguments: {
              texto: "subida de fotos",
              estado: "abierto"
            },
            _meta: {
              "io.modelcontextprotocol/protocolVersion": "2026-07-28",
              "io.modelcontextprotocol/clientInfo": {
                name: "fastmcp",
                version: "4.2.6"
              },
              "io.modelcontextprotocol/clientCapabilities": {
                elicitation: {
                  form: {},
                  url: {}
                }
              },
              "io.modelcontextprotocol/logLevel": "debug"
            }
          }
        }
      },
      {
        t: 1796012727712e-3,
        dir: "servidor→cliente",
        msg: {
          jsonrpc: "2.0",
          id: 3,
          result: {
            _meta: {
              fastmcp: {
                wrap_result: true
              },
              "io.modelcontextprotocol/serverInfo": {
                name: "mesa-de-ayuda",
                version: "4.2.6"
              }
            },
            content: [
              {
                text: "T-105: La subida de fotos se detiene con poca batería (abierto)",
                type: "text"
              }
            ],
            isError: false,
            resultType: "complete",
            structuredContent: {
              result: "T-105: La subida de fotos se detiene con poca batería (abierto)"
            }
          }
        }
      },
      {
        t: 1796012729335e-3,
        dir: "cliente→servidor",
        msg: {
          jsonrpc: "2.0",
          id: 4,
          method: "tools/call",
          params: {
            name: "comentar_ticket",
            arguments: {
              id_ticket: "T-999",
              comentario: "Ya lo revisamos."
            },
            _meta: {
              "io.modelcontextprotocol/protocolVersion": "2026-07-28",
              "io.modelcontextprotocol/clientInfo": {
                name: "fastmcp",
                version: "4.2.6"
              },
              "io.modelcontextprotocol/clientCapabilities": {
                elicitation: {
                  form: {},
                  url: {}
                }
              },
              "io.modelcontextprotocol/logLevel": "debug"
            }
          }
        }
      },
      {
        t: 179601272934e-2,
        dir: "servidor→cliente",
        msg: {
          jsonrpc: "2.0",
          id: 4,
          result: {
            content: [
              {
                text: "No existe el ticket T-999. Usa buscar_tickets para encontrar su id, con el formato T-101.",
                type: "text"
              }
            ],
            isError: true,
            resultType: "complete",
            _meta: {
              "io.modelcontextprotocol/serverInfo": {
                name: "mesa-de-ayuda",
                version: "4.2.6"
              }
            }
          }
        }
      }
    ],
    traza_solo_lectura: {
      pedido: "Agrega al ticket T-102 este comentario: el arreglo sale en la versión 4.2.2.",
      herramientas: [
        "buscar_tickets"
      ],
      latencia_s: 2.38,
      mensajes: [
        {
          tipo: "human",
          texto: "Agrega al ticket T-102 este comentario: el arreglo sale en la versión 4.2.2."
        },
        {
          tipo: "ai",
          texto: "",
          llamadas: [
            {
              name: "buscar_tickets",
              args: {
                texto: "T-102",
                estado: "todos"
              },
              id: "toolu_011Qy6f1VE2Ja8SHKD1s4vei"
            }
          ],
          tokens_entrada: 545,
          tokens_salida: 217,
          stop_reason: "tool_use"
        },
        {
          tipo: "tool",
          texto: "T-102: La app se cierra al subir fotos desde la galería (abierto)",
          tool_call_id: "toolu_011Qy6f1VE2Ja8SHKD1s4vei",
          status: "success",
          nombre: "buscar_tickets"
        },
        {
          tipo: "ai",
          texto: 'No puedo agregar comentarios a los tickets, porque mis herramientas solo permiten buscarlos. Encontré el T-102 ("La app se cierra al subir fotos desde la galería", abierto), así que puedes añadir tu comentario "el arreglo sale en la versión 4.2.2" directamente en el sistema de tickets.',
          llamadas: [],
          tokens_entrada: 793,
          tokens_salida: 116,
          stop_reason: "end_turn"
        }
      ]
    },
    propuesta_escritura: {
      pedido: "Agrega al ticket T-102 este comentario: el arreglo sale en la versión 4.2.2.",
      llamadas: [
        {
          name: "comentar_ticket",
          args: {
            id_ticket: "T-102",
            comentario: "el arreglo sale en la versión 4.2.2."
          }
        }
      ],
      texto: "",
      tokens_entrada: 789,
      tokens_salida: 97,
      ejecutada: false
    },
    total: {
      tokens_entrada: 5487,
      tokens_salida: 878,
      costo_usd: 9877e-7
    }
  };

  // src/datos.jsx
  var PRECIOS = herramientas_s5_default.precios_usd_millon;
  function usd(n, dec = 4) {
    return `USD ${Number(n).toFixed(dec)}`;
  }
  var costo = (entrada, salida = 0) => (entrada * PRECIOS.entrada + salida * PRECIOS.salida) / 1e6;
  var marcaReal = (fecha = llamadas_reales_s5_default.fecha) => `Real · Claude Haiku 5.5 · ${fecha}`;
  var marcaMcp = () => mcp_s5_default.modo === "en_vivo" ? `Real · Claude Haiku 5.5 · ${mcp_s5_default.fecha}` : "Simulado";
  function llamadaTexto(c) {
    const args = Object.entries(c.args || {}).map(([k, v]) => `${k}=${JSON.stringify(v)}`);
    return `${c.name}(${args.join(", ")})`;
  }
  var TRAZA = llamadas_reales_s5_default.traza;
  var DOS = {
    pedido: llamadas_reales_s5_default.dos_descripciones[0].pedido,
    vaga: llamadas_reales_s5_default.dos_descripciones.filter((x) => x.etiqueta === "vaga"),
    clara: llamadas_reales_s5_default.dos_descripciones.filter((x) => x.etiqueta === "clara"),
    defs: herramientas_s5_default.definiciones
  };
  var CONTEOS = llamadas_reales_s5_default.conteos;
  var CATALOGO = herramientas_s5_default.catalogo.map((c, i) => ({ ...c, tokens_anthropic: llamadas_reales_s5_default.conteos.definiciones_catalogo[i].tokens }));
  var SISTEMA_HERRAMIENTAS = llamadas_reales_s5_default.conteos.sistema_por_usar_herramientas.auto;
  var REGISTRO = mcp_s5_default.registro;
  var HERRAMIENTAS_MCP = mcp_s5_default.herramientas;
  var CIFRAS = {
    toolformer: {
      fuente: "Schick et al. (2023), arXiv 2302.04761, tablas 3, 4 y 5",
      grupos: [
        {
          titulo: "Completar hechos (LAMA)",
          medida: "Aciertos en las primeras cinco palabras, %",
          tareas: ["SQuAD", "Google-RE", "T-REx"],
          valores: { "GPT-J (6.7B)": [17.8, 4.9, 31.9], Toolformer: [33.8, 11.5, 53.5], "GPT-3 (175B)": [26.8, 7, 39.8] }
        },
        {
          titulo: "Problemas de matemáticas",
          medida: "Primer número correcto, %",
          tareas: ["ASDiv", "SVAMP", "MAWPS"],
          valores: { "GPT-J (6.7B)": [7.5, 5.2, 9.9], Toolformer: [40.4, 29.4, 44], "GPT-3 (175B)": [14, 10, 19.8] }
        },
        {
          titulo: "Preguntas abiertas",
          medida: "Respuesta en las primeras 20 palabras, %",
          tareas: ["WebQS", "NQ", "TriviaQA"],
          valores: { "GPT-J (6.7B)": [18.5, 12.8, 43.9], Toolformer: [26.3, 17.7, 48.8], "GPT-3 (175B)": [29, 22.6, 65.9] }
        }
      ]
    },
    busqueda: {
      fuente: "Anthropic (2025, 24 de noviembre), Introducing advanced tool use on the Claude Developer Platform",
      pares: [
        { modelo: "Claude Opus 4", sin: 49, con: 74 },
        { modelo: "Claude Opus 4.5", sin: 79.5, con: 88.1 }
      ],
      herramientas: 58,
      tokens_k: 55
    }
  };

  // src/herramientas.jsx
  var { useState: useState2 } = React;
  function MarcaReal({ texto }) {
    return /* @__PURE__ */ React.createElement("span", { className: "marca-real" }, texto || marcaReal());
  }
  var PIE_LLAMADA = [
    "Tres actores: el modelo, el programa y la herramienta. Cada clic es un mensaje.",
    "Paso 1. El programa envía los mensajes y la lista de herramientas: el nombre, la descripción y el esquema de cada una.",
    "Paso 2. El modelo no ejecuta nada: responde con una llamada, su nombre y sus argumentos. Termina con stop_reason «tool_use».",
    "Paso 3. El programa ejecuta la función, con esos argumentos.",
    "Paso 4. El resultado vuelve al modelo como un mensaje de herramienta, con el identificador de la llamada.",
    "Paso 5. El modelo escribe la respuesta final y termina con stop_reason «end_turn»."
  ];
  var CARRILES = { modelo: 12, programa: 50, herramienta: 88 };
  function Mensaje({ de, a, fila, alto, visto, titulo, children, clase = "" }) {
    const x1 = CARRILES[de];
    const x2 = CARRILES[a];
    const izq = Math.min(x1, x2);
    const ancho2 = Math.abs(x2 - x1);
    const haciaDerecha = x2 > x1;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `ll-mensaje ${haciaDerecha ? "derecha" : "izquierda"} ${clase} ${ver(visto)}`,
        style: { left: `${izq}%`, width: `${ancho2}%`, top: `${fila}px`, height: `${alto}px` }
      },
      /* @__PURE__ */ React.createElement("div", { className: "ll-texto" }, /* @__PURE__ */ React.createElement("b", null, titulo), children),
      /* @__PURE__ */ React.createElement("div", { className: "ll-flecha", "aria-hidden": "true" })
    );
  }
  function BarraTokens({ etiqueta, partes, maximo, visto }) {
    const total = partes.reduce((s, p) => s + p.n, 0);
    return /* @__PURE__ */ React.createElement("div", { className: `ll-barra ${ver(visto)}` }, /* @__PURE__ */ React.createElement("span", { className: "ll-barra-rotulo" }, etiqueta), /* @__PURE__ */ React.createElement("span", { className: "ll-pista", style: { width: `${total / maximo * 100}%` } }, partes.map((p) => /* @__PURE__ */ React.createElement("span", { key: p.clase, className: `ll-parte ${p.clase}`, style: { flexGrow: p.n }, title: `${p.nombre}: ${p.n} tokens` }, p.n))), /* @__PURE__ */ React.createElement("b", null, miles(total)));
  }
  function LlamadaHerramienta({ paso = 0, final }) {
    useFuentes();
    const p = final ? 5 : paso;
    const [, ai1, herr, ai2] = TRAZA.mensajes;
    const llamada = ai1.llamadas[0];
    const defs = CONTEOS.dos_claras - SISTEMA_HERRAMIENTAS;
    const msgs1 = ai1.tokens_entrada - CONTEOS.dos_claras;
    const msgs2 = ai2.tokens_entrada - CONTEOS.dos_claras;
    const partes = (m) => [
      { clase: "p-defs", nombre: "definiciones de las herramientas", n: defs },
      { clase: "p-sist", nombre: "sistema por usar herramientas", n: SISTEMA_HERRAMIENTAS },
      { clase: "p-msgs", nombre: "instrucciones y mensajes", n: m }
    ];
    const total = costo(ai1.tokens_entrada + ai2.tokens_entrada, ai1.tokens_salida + ai2.tokens_salida);
    const resultado = herr.texto.split("\n").map((l) => l.replace(/ \(fusionado, [0-9-]+\)/, "")).join(" · ");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo llamada-herramienta" }, /* @__PURE__ */ React.createElement("div", { className: "ll-escena" }, Object.entries({ modelo: "Modelo", programa: "Programa", herramienta: "Herramienta" }).map(([id, nombre]) => /* @__PURE__ */ React.createElement("div", { key: id, className: `ll-actor actor-${id}`, style: { left: `${CARRILES[id]}%` } }, nombre, /* @__PURE__ */ React.createElement("small", null, id === "modelo" ? "Claude Haiku 5.5" : id === "programa" ? "tu código, con LangChain" : "una función de Python"))), Object.keys(CARRILES).map((id) => /* @__PURE__ */ React.createElement("div", { key: id, className: "ll-vida", style: { left: `${CARRILES[id]}%` }, "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(Mensaje, { de: "programa", a: "modelo", fila: 60, alto: 56, visto: p >= 1, titulo: "1 · Los mensajes y las herramientas" }, /* @__PURE__ */ React.createElement("code", null, "buscar_issues · buscar_pull_requests")), /* @__PURE__ */ React.createElement(Mensaje, { de: "modelo", a: "programa", fila: 122, alto: 86, visto: p >= 2, titulo: "2 · Una llamada, no una acción" }, /* @__PURE__ */ React.createElement("code", null, llamadaTexto(llamada)), /* @__PURE__ */ React.createElement("span", { className: "ll-chip" }, "stop_reason: ", ai1.stop_reason)), /* @__PURE__ */ React.createElement(Mensaje, { de: "programa", a: "herramienta", fila: 214, alto: 50, visto: p >= 3, titulo: "3 · El programa la ejecuta" }, /* @__PURE__ */ React.createElement("code", null, "buscar_pull_requests(…)")), /* @__PURE__ */ React.createElement(Mensaje, { de: "herramienta", a: "programa", fila: 270, alto: 70, visto: p >= 4, titulo: "4 · El resultado" }, /* @__PURE__ */ React.createElement("code", { className: "ll-corto" }, resultado)), /* @__PURE__ */ React.createElement(Mensaje, { de: "programa", a: "modelo", fila: 270, alto: 70, visto: p >= 4, titulo: "Mensaje de herramienta" }, /* @__PURE__ */ React.createElement("code", null, 'tool_call_id="', llamada.id.slice(0, 13), '…"')), /* @__PURE__ */ React.createElement(Mensaje, { de: "modelo", a: "programa", fila: 346, alto: 92, visto: p >= 5, titulo: "5 · La respuesta final", clase: "final" }, /* @__PURE__ */ React.createElement("span", { className: "ll-respuesta" }, ai2.texto.length > 132 ? `${ai2.texto.slice(0, 130)}…` : ai2.texto), /* @__PURE__ */ React.createElement("span", { className: "ll-chip exito" }, "stop_reason: ", ai2.stop_reason))), /* @__PURE__ */ React.createElement("div", { className: "ll-contador" }, /* @__PURE__ */ React.createElement(BarraTokens, { etiqueta: "Llamada 1 al modelo", partes: partes(msgs1), maximo: ai2.tokens_entrada, visto: p >= 1 }), /* @__PURE__ */ React.createElement(BarraTokens, { etiqueta: "Llamada 2 al modelo", partes: partes(msgs2), maximo: ai2.tokens_entrada, visto: p >= 4 }), /* @__PURE__ */ React.createElement("div", { className: "ll-leyenda" }, /* @__PURE__ */ React.createElement("span", { className: "l-defs" }, "definiciones de las herramientas"), /* @__PURE__ */ React.createElement("span", { className: "l-sist" }, "sistema por usar herramientas"), /* @__PURE__ */ React.createElement("span", { className: "l-msgs" }, "instrucciones y mensajes"), /* @__PURE__ */ React.createElement("span", { className: `ll-costo ${ver(p >= 5)}` }, "Dos llamadas: ", usd(total, 6)))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_LLAMADA, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, null)));
  }
  var PIE_DECORADOR = [
    "Una función de Python con la marca @tool. No la escribes a mano: la lees y la configuras.",
    "Paso 1. @tool convierte la función en una herramienta. Su nombre es el de la función.",
    "Paso 2. El docstring, el texto entre comillas triples, se vuelve la descripción.",
    "Paso 3. Los type hints, los tipos de cada parámetro, se vuelven el esquema de los parámetros.",
    "Paso 4. Este es el esquema JSON real que recibe el modelo, generado por langchain 1.5.0.",
    "Paso 5. Esa definición viaja en cada llamada al modelo, y cada token se paga."
  ];
  var LINEAS_TOOL = [
    { parte: "decorador", html: [/* @__PURE__ */ React.createElement("span", { key: "a", className: "c-clave" }, "@tool")] },
    { parte: "firma", html: [
      /* @__PURE__ */ React.createElement("span", { key: "a", className: "c-clave" }, "def"),
      " ",
      /* @__PURE__ */ React.createElement("span", { key: "b", className: "c-funcion" }, "buscar_pull_requests"),
      "(consulta: ",
      /* @__PURE__ */ React.createElement("span", { key: "c", className: "c-tipo" }, "str"),
      ", estado: ",
      /* @__PURE__ */ React.createElement("span", { key: "d", className: "c-tipo" }, "Literal["),
      /* @__PURE__ */ React.createElement("span", { key: "e", className: "c-texto" }, '"abierto"'),
      ", ",
      /* @__PURE__ */ React.createElement("span", { key: "f", className: "c-texto" }, '"fusionado"'),
      ", ",
      /* @__PURE__ */ React.createElement("span", { key: "g", className: "c-texto" }, '"todos"'),
      /* @__PURE__ */ React.createElement("span", { key: "h", className: "c-tipo" }, "]"),
      " = ",
      /* @__PURE__ */ React.createElement("span", { key: "i", className: "c-texto" }, '"todos"'),
      ") -> ",
      /* @__PURE__ */ React.createElement("span", { key: "j", className: "c-tipo" }, "str"),
      ":"
    ] },
    { parte: "doc", html: ["    ", /* @__PURE__ */ React.createElement("span", { key: "a", className: "c-texto" }, '"""Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.')] },
    { parte: "doc", html: ["    ", /* @__PURE__ */ React.createElement("span", { key: "a", className: "c-texto" }, "Úsala para saber si un error ya se corrigió o qué cambió en el código.")] },
    { parte: "doc", html: ["    ", /* @__PURE__ */ React.createElement("span", { key: "a", className: "c-texto" }, 'Un arreglo existe cuando su pull request está fusionado."""')] },
    { parte: "cuerpo", html: ["    ", /* @__PURE__ */ React.createElement("span", { key: "a", className: "c-clave" }, "return"), " buscar(PULL_REQUESTS, consulta, estado)"] }
  ];
  function lineasEsquema(def) {
    const props = def.input_schema.properties;
    const estado = props.estado;
    const desc = def.description.split("\n")[0];
    return [
      `{"name": "${def.name}",`,
      ` "description": "${desc.slice(0, 44)}…",`,
      ` "input_schema": {"type": "${def.input_schema.type}", "required": ${JSON.stringify(def.input_schema.required).replace(/,/g, ", ")},`,
      `   "properties": {"consulta": ${JSON.stringify(props.consulta).replace(/:/g, ": ")},`,
      `     "estado": {"type": "${estado.type}", "default": "${estado.default}",`,
      `                "enum": ${JSON.stringify(estado.enum).replace(/,/g, ", ")}}}}}`
    ];
  }
  function DecoradorEsquema({ paso = 0, final }) {
    useFuentes();
    const p = final ? 5 : paso;
    const D = herramientas_s5_default.decorador;
    const activa = p === 1 ? "decorador" : p === 2 ? "doc" : p === 3 ? "firma" : null;
    const tokensAnthropic = CONTEOS.definiciones_catalogo.find((d) => d.nombre === D.nombre).tokens;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo decorador-esquema" }, /* @__PURE__ */ React.createElement("pre", { className: `lp-codigo de-codigo ${activa ? "leyendo" : ""}` }, LINEAS_TOOL.map((l, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: `lp-linea ${activa && l.parte === activa ? "activa" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "lp-numero" }, i + 1), /* @__PURE__ */ React.createElement("span", null, l.html)))), /* @__PURE__ */ React.createElement("div", { className: "de-paneles" }, /* @__PURE__ */ React.createElement("div", { className: "de-izquierda" }, /* @__PURE__ */ React.createElement("div", { className: `tarjeta de-panel ${ver(p >= 1)}` }, /* @__PURE__ */ React.createElement("h4", null, "Nombre"), /* @__PURE__ */ React.createElement("code", null, D.nombre)), /* @__PURE__ */ React.createElement("div", { className: `tarjeta de-panel ${ver(p >= 2)}` }, /* @__PURE__ */ React.createElement("h4", null, "Descripción, desde el docstring"), /* @__PURE__ */ React.createElement("p", null, D.descripcion)), /* @__PURE__ */ React.createElement("div", { className: `tarjeta de-panel ${ver(p >= 3)}` }, /* @__PURE__ */ React.createElement("h4", null, "Parámetros, desde los type hints"), /* @__PURE__ */ React.createElement("table", { className: "de-parametros" }, /* @__PURE__ */ React.createElement("tbody", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("code", null, "consulta")), /* @__PURE__ */ React.createElement("td", null, "texto"), /* @__PURE__ */ React.createElement("td", null, "obligatorio")), /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("code", null, "estado")), /* @__PURE__ */ React.createElement("td", null, "uno de tres valores"), /* @__PURE__ */ React.createElement("td", null, "por defecto, «todos»")))))), /* @__PURE__ */ React.createElement("div", { className: "de-derecha" }, /* @__PURE__ */ React.createElement("div", { className: `de-json ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("h4", null, "Lo que recibe el modelo"), /* @__PURE__ */ React.createElement("pre", null, lineasEsquema(D.definicion).join("\n"))), /* @__PURE__ */ React.createElement("div", { className: `de-tokens ${ver(p >= 5)}` }, /* @__PURE__ */ React.createElement("div", { className: "cifra-grande" }, /* @__PURE__ */ React.createElement("b", null, D.tokens_o200k), /* @__PURE__ */ React.createElement("span", null, "tokens con o200k_base, de tiktoken")), /* @__PURE__ */ React.createElement("div", { className: "cifra-grande" }, /* @__PURE__ */ React.createElement("b", null, tokensAnthropic), /* @__PURE__ */ React.createElement("span", null, "tokens con el conteo de Anthropic, para Claude Haiku 5.5"))))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_DECORADOR, paso: p })));
  }
  var PIE_COSTO = [
    "Lo que suman las definiciones en cada llamada al modelo. Cada clic agrega una barra.",
    "Dos herramientas: las del ejemplo de la sesión.",
    "Cinco herramientas: el costo fijo de usar herramientas pesa menos; las definiciones, más.",
    "Veinte herramientas: casi 2 800 tokens antes de que el modelo lea el pedido."
  ];
  function CostoHerramientas({ paso = 0, final }) {
    useFuentes();
    const p = final ? 3 : paso;
    const filas = [2, 5, 20].map((n) => {
      const total = CONTEOS.por_numero[String(n)];
      return { n, total, sistema: SISTEMA_HERRAMIENTAS, defs: total - SISTEMA_HERRAMIENTAS, mil: costo(total) * 1e3 };
    });
    const maximo = filas[filas.length - 1].total;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo costo-herramientas" }, /* @__PURE__ */ React.createElement("div", { className: "ch-filas" }, filas.map((f, i) => /* @__PURE__ */ React.createElement("div", { key: f.n, className: `ch-fila ${ver(p >= i + 1)}` }, /* @__PURE__ */ React.createElement("span", { className: "ch-rotulo" }, /* @__PURE__ */ React.createElement("b", null, f.n), " herramientas"), /* @__PURE__ */ React.createElement("span", { className: "ch-pista" }, /* @__PURE__ */ React.createElement("span", { className: "ch-sistema", style: { width: `${f.sistema / maximo * 100}%` } }, f.sistema), /* @__PURE__ */ React.createElement("span", { className: "ch-defs", style: { width: `${f.defs / maximo * 100}%` } }, miles(f.defs))), /* @__PURE__ */ React.createElement("span", { className: "ch-total" }, /* @__PURE__ */ React.createElement("b", null, miles(f.total)), " tokens"), /* @__PURE__ */ React.createElement("span", { className: "ch-mil" }, usd(f.mil, 2), " por cada mil llamadas")))), /* @__PURE__ */ React.createElement("div", { className: "tp-leyenda" }, /* @__PURE__ */ React.createElement("span", { className: "l-sist" }, "sistema por usar herramientas, el mismo con 2 o con 20"), /* @__PURE__ */ React.createElement("span", { className: "l-defs" }, "definiciones de las herramientas")), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_COSTO, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, { texto: `Conteo real · Anthropic · ${CONTEOS.fecha}` })));
  }
  function DemoHerramientas() {
    useFuentes();
    const [activas, setActivas] = useState2(() => /* @__PURE__ */ new Set([0, 1]));
    const tok = window.GPTTokenizer_o200k_base;
    const hay = !!(tok && tok.encode);
    const lista = [...activas].sort((a, b) => a - b).map((i) => CATALOGO[i]);
    const o200k = hay ? lista.reduce((s, c) => s + tok.encode(c.texto).length, 0) : lista.reduce((s, c) => s + c.tokens_o200k, 0);
    const anthropic = lista.length ? SISTEMA_HERRAMIENTAS + lista.reduce((s, c) => s + c.tokens_anthropic, 0) : 0;
    const soltar = (e) => e && e.currentTarget && e.currentTarget.blur();
    const alternar = (i, e) => {
      setActivas((prev) => {
        const s = new Set(prev);
        if (s.has(i)) s.delete(i);
        else s.add(i);
        return s;
      });
      soltar(e);
    };
    const todas = (si, e) => {
      setActivas(new Set(si ? CATALOGO.map((_, i) => i) : []));
      soltar(e);
    };
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo demo-herramientas" }, /* @__PURE__ */ React.createElement("div", { className: "dh-catalogo" }, CATALOGO.map((c, i) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: c.nombre,
        type: "button",
        className: `dh-chip ${activas.has(i) ? "activa" : ""} ${c.escritura ? "escritura" : ""}`,
        onClick: (e) => alternar(i, e),
        "aria-pressed": activas.has(i)
      },
      c.nombre
    ))), /* @__PURE__ */ React.createElement("div", { className: "dh-controles" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => todas(true, e) }, "Todas"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => todas(false, e) }, "Ninguna"), /* @__PURE__ */ React.createElement("span", { className: "chico texto-suave" }, "Haz clic en una herramienta para agregarla o quitarla.")), /* @__PURE__ */ React.createElement("div", { className: "dl-cifras dh-cifras" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, activas.size), /* @__PURE__ */ React.createElement("span", null, "herramientas en la llamada")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, miles(o200k)), /* @__PURE__ */ React.createElement("span", null, "tokens con o200k_base, contados aquí con gpt-tokenizer")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, miles(anthropic)), /* @__PURE__ */ React.createElement("span", null, "tokens para Claude Haiku 5.5, con los 286 del sistema")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, usd(costo(anthropic) * 1e3, 3)), /* @__PURE__ */ React.createElement("span", null, "por cada mil llamadas, solo por las definiciones"))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "Los tokens de Claude suman las definiciones medidas una a una con el conteo de Anthropic. El borde punteado marca las herramientas de escritura."), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Catálogo ilustrativo" })));
  }
  var PIE_DOS = [
    "El mismo pedido, dos veces. Solo cambia cómo están escritas las herramientas.",
    "Paso 1. El pedido no dice «pull request»: dice «cambios ya fusionados».",
    "Paso 2. Dos herramientas parecidas, con la misma descripción vaga y un parámetro «q».",
    'Paso 3. El modelo eligió bien la herramienta, pero pidió estado="merged": un valor que el repositorio no conoce.',
    "Paso 4. Las mismas herramientas, con descripciones que dicen cuándo usar cada una y qué valores acepta «estado».",
    'Paso 5. Una sola llamada, con estado="fusionado". Pasó en los cinco intentos.'
  ];
  function TarjetaHerramienta({ def, variante }) {
    const props = def.definicion.input_schema.properties;
    return /* @__PURE__ */ React.createElement("div", { className: `dd-herramienta ${variante}` }, /* @__PURE__ */ React.createElement("code", { className: "dd-nombre" }, def.nombre), /* @__PURE__ */ React.createElement("p", { className: "dd-desc" }, def.descripcion.replace(/\n/g, " ")), /* @__PURE__ */ React.createElement("div", { className: "dd-params" }, Object.entries(props).map(([k, v]) => /* @__PURE__ */ React.createElement("span", { key: k }, /* @__PURE__ */ React.createElement("code", null, k), ": ", v.enum ? v.enum.map((x) => `"${x}"`).join(" | ") : v.type === "string" ? "texto" : v.type))));
  }
  function Llamadas({ intento, malo }) {
    return /* @__PURE__ */ React.createElement("ul", { className: "dd-llamadas" }, intento.llamadas.map((c, i) => /* @__PURE__ */ React.createElement("li", { key: i }, /* @__PURE__ */ React.createElement("code", null, c.name, "(", Object.entries(c.args).map(([k, v], j2) => /* @__PURE__ */ React.createElement("span", { key: k }, j2 ? ", " : "", k, "=", /* @__PURE__ */ React.createElement("span", { className: malo && k === "estado" ? "dd-malo" : k === "estado" ? "dd-bueno" : "" }, JSON.stringify(v)))), ")"))));
  }
  function DosDescripciones({ paso = 0, final }) {
    useFuentes();
    const p = final ? 5 : paso;
    const vaga = DOS.vaga[0];
    const clara = DOS.clara[0];
    const llamadasVaga = DOS.vaga.map((x) => x.llamadas.length);
    const todasMerged = DOS.vaga.every((x) => x.llamadas.every((c) => c.args.estado === "merged"));
    const todasBien = DOS.clara.every((x) => x.llamadas.length === 1 && x.llamadas[0].name === "buscar_pull_requests" && x.llamadas[0].args.estado === "fusionado");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo dos-descripciones" }, /* @__PURE__ */ React.createElement("p", { className: `dd-pedido ${ver(p >= 1)}` }, /* @__PURE__ */ React.createElement("b", null, "Pedido"), "«", DOS.pedido, "»"), /* @__PURE__ */ React.createElement("div", { className: "dd-columnas" }, /* @__PURE__ */ React.createElement("div", { className: "dd-columna" }, /* @__PURE__ */ React.createElement("h4", { className: ver(p >= 2) }, "Descripción vaga"), /* @__PURE__ */ React.createElement("div", { className: ver(p >= 2) }, DOS.defs.vaga.map((d) => /* @__PURE__ */ React.createElement(TarjetaHerramienta, { key: d.nombre, def: d, variante: "vaga" }))), /* @__PURE__ */ React.createElement("div", { className: `dd-resultado malo ${ver(p >= 3)}` }, /* @__PURE__ */ React.createElement(Llamadas, { intento: vaga, malo: true }), /* @__PURE__ */ React.createElement("span", null, todasMerged ? `estado="merged" en los ${DOS.vaga.length} intentos` : "estado distinto de los permitidos", ", con ", Math.min(...llamadasVaga), " o ", Math.max(...llamadasVaga), " llamadas cada vez."))), /* @__PURE__ */ React.createElement("div", { className: "dd-columna" }, /* @__PURE__ */ React.createElement("h4", { className: ver(p >= 4) }, "Descripción clara"), /* @__PURE__ */ React.createElement("div", { className: ver(p >= 4) }, DOS.defs.clara.map((d) => /* @__PURE__ */ React.createElement(TarjetaHerramienta, { key: d.nombre, def: d, variante: "clara" }))), /* @__PURE__ */ React.createElement("div", { className: `dd-resultado bueno ${ver(p >= 5)}` }, /* @__PURE__ */ React.createElement(Llamadas, { intento: clara }), /* @__PURE__ */ React.createElement("span", null, todasBien ? `La misma llamada en los ${DOS.clara.length} intentos.` : "Revisa los intentos en ejemplos/.")))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_DOS, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, { texto: `Real · Claude Haiku 5.5 · 5 intentos por variante · ${llamadas_reales_s5_default.fecha}` })));
  }
  function MasHerramientas() {
    useFuentes();
    const B = CIFRAS.busqueda;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo mas-herramientas" }, /* @__PURE__ */ React.createElement("div", { className: "mh-grafico" }, B.pares.map((par) => /* @__PURE__ */ React.createElement("div", { key: par.modelo, className: "mh-par" }, /* @__PURE__ */ React.createElement("h4", null, par.modelo), /* @__PURE__ */ React.createElement("div", { className: "mh-barra sin" }, /* @__PURE__ */ React.createElement("span", { style: { width: `${par.sin}%` } }), /* @__PURE__ */ React.createElement("b", null, par.sin, " %"), /* @__PURE__ */ React.createElement("small", null, "todas las definiciones cargadas")), /* @__PURE__ */ React.createElement("div", { className: "mh-barra con" }, /* @__PURE__ */ React.createElement("span", { style: { width: `${par.con}%` } }), /* @__PURE__ */ React.createElement("b", null, par.con, " %"), /* @__PURE__ */ React.createElement("small", null, "con búsqueda de herramientas"))))), /* @__PURE__ */ React.createElement("div", { className: "cifra-grande mh-cifra" }, /* @__PURE__ */ React.createElement("b", null, "≈ ", B.tokens_k, " 000"), /* @__PURE__ */ React.createElement("span", null, "tokens ocupan ", B.herramientas, " herramientas de cinco servidores MCP, antes de empezar la conversación")));
  }
  var COLORES_MODELO = { "GPT-J (6.7B)": "var(--texto-tenue)", Toolformer: "var(--acento)", "GPT-3 (175B)": "var(--acento-2)" };
  function ResultadosToolformer() {
    useFuentes();
    const T = CIFRAS.toolformer;
    const maximo = 70;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo resultados-toolformer" }, /* @__PURE__ */ React.createElement("div", { className: "rt-leyenda leyenda-puntos" }, Object.entries(COLORES_MODELO).map(([m, c]) => /* @__PURE__ */ React.createElement("span", { key: m }, /* @__PURE__ */ React.createElement("i", { style: { background: c } }), m))), /* @__PURE__ */ React.createElement("div", { className: "rt-paneles" }, T.grupos.map((g) => /* @__PURE__ */ React.createElement("div", { key: g.titulo, className: "rt-panel" }, /* @__PURE__ */ React.createElement("h4", null, g.titulo), /* @__PURE__ */ React.createElement("p", { className: "rt-medida" }, g.medida), g.tareas.map((tarea, i) => /* @__PURE__ */ React.createElement("div", { key: tarea, className: "rt-tarea" }, /* @__PURE__ */ React.createElement("span", { className: "rt-nombre" }, tarea), Object.entries(g.valores).map(([modelo, vals]) => /* @__PURE__ */ React.createElement("span", { key: modelo, className: "rt-barra" }, /* @__PURE__ */ React.createElement("span", { style: { width: `${vals[i] / maximo * 100}%`, background: COLORES_MODELO[modelo] } }), /* @__PURE__ */ React.createElement("b", null, vals[i].toFixed(1))))))))));
  }
  var PIE_FALLAS = [
    "Tres formas de fallar. Cada clic llena una columna con su traza real.",
    "Un error: con ToolErrorMiddleware, la excepción vuelve al modelo como un mensaje con estado «error». El modelo lo informa.",
    "Una demora: el tiempo de espera agotado se trata como un error. El modelo reintentó una vez y luego lo informó.",
    "Un resultado enorme: la herramienta devuelve 5 de 1 240 issues y dice cómo filtrar. El modelo no inventa los demás."
  ];
  var RESUMEN_FALLA = {
    error: { clase: "aviso", texto: "Informa el error" },
    demora: { clase: "aviso", texto: "Reintenta una vez e informa" },
    enorme: { clase: "exito", texto: "Muestra lo recortado y pide un filtro" }
  };
  function MiniTraza({ mensajes }) {
    return /* @__PURE__ */ React.createElement("ol", { className: "tz-lista mini" }, mensajes.filter((m) => m.tipo !== "human").map((m, i) => /* @__PURE__ */ React.createElement("li", { key: i, className: `tz-mensaje ${m.tipo === "ai" ? "rol-modelo" : "rol-herramienta"} ${m.status === "error" ? "rol-limite" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "tz-rol" }, m.tipo === "ai" ? "Modelo" : "Herramienta", m.tipo === "tool" ? /* @__PURE__ */ React.createElement("em", { className: m.status === "error" ? "tz-error" : "" }, m.status) : null), m.tipo === "ai" && m.llamadas.length ? /* @__PURE__ */ React.createElement("span", { className: "tz-llamada" }, "pide ", /* @__PURE__ */ React.createElement("code", null, llamadaTexto(m.llamadas[0]))) : /* @__PURE__ */ React.createElement("span", { className: "tz-texto" }, m.texto.length > 118 ? `${m.texto.slice(0, 116)}…` : m.texto))));
  }
  function TresFallas({ paso = 0, final }) {
    useFuentes();
    const p = final ? 3 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo tres-fallas" }, /* @__PURE__ */ React.createElement("div", { className: "tres-trazas" }, llamadas_reales_s5_default.fallas.map((f, i) => /* @__PURE__ */ React.createElement("div", { key: f.id, className: `tt-columna ${ver(p >= i + 1)}` }, /* @__PURE__ */ React.createElement("h3", null, f.titulo), /* @__PURE__ */ React.createElement("p", { className: "tf-pedido" }, "«", f.pedido, "»"), /* @__PURE__ */ React.createElement(MiniTraza, { mensajes: f.mensajes }), /* @__PURE__ */ React.createElement("div", { className: `tt-resultado ${RESUMEN_FALLA[f.id].clase}` }, /* @__PURE__ */ React.createElement("b", null, RESUMEN_FALLA[f.id].texto), /* @__PURE__ */ React.createElement("span", null, "No inventa un resultado."))))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_FALLAS, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, null)));
  }

  // src/mcp.jsx
  var APPS = ["Claude", "ChatGPT", "VS Code", "Gemini CLI", "Tu agente"];
  var SISTEMAS = ["GitHub", "Tickets", "Despliegues", "Correo", "Calendario", "Base de datos"];
  var PIE_CONECTORES = [
    "Cada aplicación de IA necesita hablar con cada sistema.",
    "Paso 1. Tres aplicaciones y cuatro sistemas: doce conectores, cada uno escrito aparte.",
    "Paso 2. Con cinco aplicaciones y seis sistemas, los conectores suben a treinta.",
    "Paso 3. Con un estándar común, cada aplicación y cada sistema se conectan una sola vez: once conexiones."
  ];
  function Pastilla({ x, y, texto, lado, clase = "" }) {
    const w = Math.max(120, ancho(texto, 19, 700) + 34);
    return /* @__PURE__ */ React.createElement("g", { className: `nodo ${clase}` }, /* @__PURE__ */ React.createElement("rect", { x: lado === "izq" ? x - w : x, y: y - 22, width: w, height: 44, rx: 22 }), /* @__PURE__ */ React.createElement("text", { x: lado === "izq" ? x - w / 2 : x + w / 2, y, textAnchor: "middle", dominantBaseline: "central", fontSize: 19, fontWeight: 700, className: "t-titulo" }, texto));
  }
  function MuchosConectores({ paso = 0, final, quieto }) {
    useFuentes();
    const p = final ? 3 : paso;
    const nApps = p >= 2 ? 5 : 3;
    const nSis = p >= 2 ? 6 : 4;
    const yApp = (i, n) => 232 + (i - (n - 1) / 2) * 68;
    const xA = 300;
    const xS = 860;
    const hub = { x: 580, y: 232 };
    const directas = [];
    for (let i = 0; i < 5; i++) {
      for (let j2 = 0; j2 < 6; j2++) {
        const vis = p >= 1 && p < 3 && i < nApps && j2 < nSis;
        directas.push(/* @__PURE__ */ React.createElement(
          "path",
          {
            key: `${i}-${j2}`,
            d: `M${xA} ${yApp(i, nApps)} L${xS} ${yApp(j2, nSis)}`,
            className: `mc-linea ${vis ? "visible" : ""}`
          }
        ));
      }
    }
    const cuenta = p >= 3 ? "5 + 6 = 11 conexiones" : p >= 2 ? "5 × 6 = 30 conectores" : p >= 1 ? "3 × 4 = 12 conectores" : "";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo muchos-conectores" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama",
        viewBox: "0 0 1160 450",
        role: "img",
        "aria-label": "Aplicaciones de IA a la izquierda y sistemas a la derecha. Sin un estándar, cada par necesita un conector; con MCP, todos pasan por un mismo protocolo"
      },
      /* @__PURE__ */ React.createElement("text", { x: 170, y: 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 17, fontWeight: 700, className: "t-acento" }, "Aplicaciones de IA"),
      /* @__PURE__ */ React.createElement("text", { x: 990, y: 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 17, fontWeight: 700, className: "t-acento-2" }, "Sistemas"),
      /* @__PURE__ */ React.createElement("g", null, directas),
      APPS.map((a, i) => /* @__PURE__ */ React.createElement("path", { key: `h${a}`, d: `M${xA} ${yApp(i, 5)} L${hub.x - 70} ${hub.y}`, className: `mc-linea hub ${p >= 3 ? "visible" : ""}` })),
      SISTEMAS.map((s, j2) => /* @__PURE__ */ React.createElement("path", { key: `h${s}`, d: `M${hub.x + 70} ${hub.y} L${xS} ${yApp(j2, 6)}`, className: `mc-linea hub ${p >= 3 ? "visible" : ""}` })),
      /* @__PURE__ */ React.createElement("g", { className: `nodo acento mc-hub ${p >= 3 ? "visible" : ""}` }, /* @__PURE__ */ React.createElement("rect", { x: hub.x - 70, y: hub.y - 34, width: 140, height: 68, rx: 18 }), /* @__PURE__ */ React.createElement("text", { x: hub.x, y: hub.y, textAnchor: "middle", dominantBaseline: "central", fontSize: 28, fontWeight: 700, className: "t-titulo" }, "MCP")),
      APPS.map((a, i) => /* @__PURE__ */ React.createElement("g", { key: a, className: `mc-extremo ${i < nApps ? "visible" : ""}` }, /* @__PURE__ */ React.createElement(Pastilla, { x: xA, y: yApp(i, i < nApps ? nApps : 5), texto: a, lado: "izq", clase: "acento" }))),
      SISTEMAS.map((s, j2) => /* @__PURE__ */ React.createElement("g", { key: s, className: `mc-extremo ${j2 < nSis ? "visible" : ""}` }, /* @__PURE__ */ React.createElement(Pastilla, { x: xS, y: yApp(j2, j2 < nSis ? nSis : 6), texto: s, lado: "der", clase: "acento-2" }))),
      cuenta ? /* @__PURE__ */ React.createElement(Chip, { x: 580, y: 430, texto: cuenta, px: 17, clase: p >= 3 ? "chip-acento" : "" }) : null
    ), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_CONECTORES, paso: p }));
  }
  var PIE_ARQ = [
    "El anfitrión es la aplicación de IA. Adentro tiene un cliente MCP por cada servidor.",
    "Paso 1. El anfitrión crea un cliente por cada servidor al que se conecta.",
    "Paso 2. Cada cliente tiene una conexión dedicada con su servidor: local, por stdio, o remota, por HTTP."
  ];
  function ArquitecturaMcp({ paso = 0, final, oficial = false }) {
    useFuentes();
    const idP = useIdSvg("punta-arq");
    const p = final || oficial ? 2 : paso;
    const clientes = oficial ? ["Cliente MCP 1", "Cliente MCP 2", "Cliente MCP 3", "Cliente MCP 4"] : ["Cliente MCP 1", "Cliente MCP 2"];
    const servidores = oficial ? [{ t: "Servidor A · local", s: "por ejemplo, archivos" }, { t: "Servidor B · local", s: "por ejemplo, una base de datos" }, { t: "Servidor C · remoto", s: "por ejemplo, Sentry" }] : [{ t: "mesa-de-ayuda", s: "local · FastMCP · tickets ficticios" }, { t: "GitHub MCP Server", s: "remoto · lo mantiene GitHub" }];
    const conexiones = oficial ? [[0, 0], [1, 1], [2, 2], [3, 2]] : [[0, 0], [1, 1]];
    const transporte = oficial ? ["conexión dedicada", "conexión dedicada", "conexión dedicada", "conexión dedicada"] : ["stdio o en memoria", "HTTP"];
    const altoCliente = 64;
    const yCli = (i) => 110 + i * (oficial ? 78 : 120) + (oficial ? 0 : 30);
    const ySrv = (j2) => oficial ? 110 + j2 * 104 + 20 : yCli(j2);
    const nCli = clientes.map((_, i) => nodo(330, yCli(i), 230, altoCliente));
    const nSrv = servidores.map((_, j2) => nodo(890, ySrv(j2), 330, 84));
    const altoAnf = oficial ? 380 : 330;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo arquitectura-mcp" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama",
        viewBox: oficial ? "40 20 1100 410" : "0 0 1160 450",
        role: "img",
        "aria-label": "Un anfitrión con varios clientes MCP. Cada cliente se conecta con un servidor MCP, local o remoto"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement("g", { className: "nodo acento" }, /* @__PURE__ */ React.createElement("rect", { x: 60, y: 40, width: 540, height: altoAnf, rx: 26, className: "anfitrion" })),
      /* @__PURE__ */ React.createElement("text", { x: 330, y: 72, textAnchor: "middle", dominantBaseline: "central", fontSize: 22, fontWeight: 700, className: "t-titulo t-acento" }, oficial ? "Anfitrión: la aplicación de IA" : "Anfitrión: tu agente, con LangChain"),
      /* @__PURE__ */ React.createElement("g", { className: ver(p >= 1) }, clientes.map((c, i) => /* @__PURE__ */ React.createElement(Nodo, { key: c, n: nCli[i], titulo: c, sub: oficial ? null : "MCPAdapter", px: 20, pxSub: 14, clase: "acento-2" }))),
      /* @__PURE__ */ React.createElement("g", { className: ver(p >= 2) }, conexiones.map(([i, j2], k) => /* @__PURE__ */ React.createElement(Flecha, { key: k, de: nCli[i], a: nSrv[j2], rotulo: transporte[k], idPunta: idP, pxRotulo: 14 })), servidores.map((s, j2) => /* @__PURE__ */ React.createElement(Nodo, { key: s.t, n: nSrv[j2], titulo: s.t, sub: s.s, px: 20, pxSub: 14 })))
    ), oficial ? null : /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ARQ, paso: p }));
  }
  var PIE_MCP = [
    "Tres actores: el anfitrión, con el modelo; el cliente MCP; y el servidor de la mesa de ayuda. Cada clic es un paso.",
    "Paso 1. server/discover: el cliente pregunta qué versión y qué capacidades tiene el servidor. Desde 2026-07-28 ya no hay initialize.",
    "Paso 2. tools/list: el servidor devuelve sus herramientas, con su nombre, su descripción, su esquema y sus anotaciones.",
    "Paso 3. El modelo decide una llamada, como en el bloque 5.1. El cliente la convierte en un mensaje MCP.",
    "Paso 4. tools/call: el cliente envía el nombre de la herramienta y sus argumentos.",
    "Paso 5. Vuelve el resultado. Si la herramienta falla, vuelve con isError: true, y el modelo lo informa."
  ];
  var META = "io.modelcontextprotocol/";
  var corto = (t, n) => t.length > n ? `${t.slice(0, n - 1)}…` : t;
  var j = (v) => JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "');
  function mensajesMcp() {
    const [disc, discR, list, listR, call, callR, call2, call2R] = REGISTRO.map((r) => r.msg);
    const pm = disc.params._meta;
    const tools = listR.result.tools;
    const t0 = tools[0];
    return {
      1: {
        pedido: [
          `{"jsonrpc": "2.0", "id": ${disc.id}, "method": "${disc.method}",`,
          ` "params": {"_meta": {`,
          `   "${META}protocolVersion": "${pm[`${META}protocolVersion`]}",`,
          `   "${META}clientInfo": ${j(pm[`${META}clientInfo`])},`,
          `   "${META}clientCapabilities": {…}}}}`
        ],
        respuesta: [
          `{"jsonrpc": "2.0", "id": ${discR.id}, "result": {`,
          `  "supportedVersions": ${j(discR.result.supportedVersions)},`,
          `  "capabilities": {"tools": ${j(discR.result.capabilities.tools)}, "resources": {…}, "prompts": {…}},`,
          `  "_meta": {"${META}serverInfo": ${j(discR.result._meta[`${META}serverInfo`])}}}}`
        ]
      },
      2: {
        pedido: [`{"jsonrpc": "2.0", "id": ${list.id}, "method": "${list.method}", "params": {"_meta": {…}}}`],
        respuesta: [
          `{"jsonrpc": "2.0", "id": ${listR.id}, "result": {"tools": [`,
          `  {"name": "${t0.name}", "description": "${corto(t0.description, 40)}",`,
          `   "inputSchema": {"type": "object", "properties": {"texto": {…}, "estado": {…}}},`,
          `   "annotations": ${j(t0.annotations)}},`,
          `  ${tools.slice(1).map((t) => `{"name": "${t.name}", …}`).join(", ")}]}}`
        ]
      },
      4: {
        pedido: [
          `{"jsonrpc": "2.0", "id": ${call.id}, "method": "${call.method}",`,
          ` "params": {"name": "${call.params.name}",`,
          `   "arguments": ${j(call.params.arguments)},`,
          `   "_meta": {"${META}protocolVersion": "${call.params._meta[`${META}protocolVersion`]}", …}}}`
        ]
      },
      5: {
        respuesta: [
          `{"jsonrpc": "2.0", "id": ${callR.id}, "result": {`,
          `  "content": [{"type": "text", "text": "${corto(callR.result.content[0].text.split("\n")[0], 44)}"}],`,
          `  "isError": ${callR.result.isError}}}`
        ],
        error: [
          `{"jsonrpc": "2.0", "id": ${call2R.id}, "result": {`,
          `  "content": [{"type": "text", "text": "${corto(call2R.result.content[0].text, 44)}"}],`,
          `  "isError": ${call2R.result.isError}}}`
        ],
        pedidoError: `tools/call · ${call2.params.name}(${Object.entries(call2.params.arguments).map(([k, v]) => `${k}="${v}"`).join(", ")})`
      }
    };
  }
  var CARRILES_MCP = [
    { id: "anfitrion", nombre: "Anfitrión", sub: "el agente y su modelo", x: 70 },
    { id: "cliente", nombre: "Cliente MCP", sub: "MCPAdapter", x: 250 },
    { id: "servidor", nombre: "Servidor MCP", sub: "mesa-de-ayuda", x: 430 }
  ];
  var FLECHAS_MCP = [
    { paso: 1, de: "cliente", a: "servidor", rotulo: "server/discover", y: 118 },
    { paso: 1, de: "servidor", a: "cliente", rotulo: "versión y capacidades", y: 150 },
    { paso: 2, de: "cliente", a: "servidor", rotulo: "tools/list", y: 196 },
    { paso: 2, de: "servidor", a: "cliente", rotulo: "tres herramientas", y: 228 },
    { paso: 3, de: "anfitrion", a: "cliente", rotulo: "el modelo pide una", y: 274 },
    { paso: 4, de: "cliente", a: "servidor", rotulo: "tools/call", y: 320 },
    { paso: 5, de: "servidor", a: "cliente", rotulo: "resultado o error", y: 352 },
    { paso: 5, de: "cliente", a: "anfitrion", rotulo: "mensaje de herramienta", y: 384 }
  ];
  function Bloque({ titulo, lineas, clase = "" }) {
    return /* @__PURE__ */ React.createElement("div", { className: `lm-bloque ${clase}` }, /* @__PURE__ */ React.createElement("h4", null, titulo), /* @__PURE__ */ React.createElement("pre", null, lineas.join("\n")));
  }
  function LlamadaMcp({ paso = 0, final }) {
    useFuentes();
    const idP = useIdSvg("punta-mcp");
    const p = final ? 5 : paso;
    const X = Object.fromEntries(CARRILES_MCP.map((c) => [c.id, c.x]));
    const m = mensajesMcp();
    const traza = mcp_s5_default.traza_leer.mensajes;
    const llamada = traza.find((x) => x.tipo === "ai" && x.llamadas && x.llamadas.length).llamadas[0];
    let inspector = /* @__PURE__ */ React.createElement("p", { className: "lm-vacio" }, "Cada clic muestra el mensaje real de su paso.");
    if (p === 1) inspector = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Bloque, { titulo: "Cliente → servidor", lineas: m[1].pedido }), /* @__PURE__ */ React.createElement(Bloque, { titulo: "Servidor → cliente", lineas: m[1].respuesta }));
    if (p === 2) inspector = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Bloque, { titulo: "Cliente → servidor", lineas: m[2].pedido }), /* @__PURE__ */ React.createElement(Bloque, { titulo: "Servidor → cliente", lineas: m[2].respuesta }));
    if (p === 3) inspector = /* @__PURE__ */ React.createElement("div", { className: "lm-bloque modelo" }, /* @__PURE__ */ React.createElement("h4", null, "El modelo, en el anfitrión"), /* @__PURE__ */ React.createElement("pre", null, `tool_calls: [${llamadaTexto(llamada)}]`), /* @__PURE__ */ React.createElement("p", { className: "chico texto-suave" }, "El modelo solo ve herramientas de LangChain. MCPAdapter las creó a partir de tools/list."));
    if (p === 4) inspector = /* @__PURE__ */ React.createElement(Bloque, { titulo: "Cliente → servidor", lineas: m[4].pedido });
    if (p >= 5) inspector = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Bloque, { titulo: "Servidor → cliente: resultado", lineas: m[5].respuesta }), /* @__PURE__ */ React.createElement(Bloque, { titulo: "Otro pedido, con un ticket que no existe: servidor → cliente", lineas: m[5].error, clase: "error" }));
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo llamada-mcp" }, /* @__PURE__ */ React.createElement("svg", { className: "diagrama lm-carriles", viewBox: "0 0 500 410", role: "img", "aria-label": "El anfitrión, el cliente MCP y el servidor MCP, con los mensajes de cada paso" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })), CARRILES_MCP.map((c) => /* @__PURE__ */ React.createElement("g", { key: c.id }, /* @__PURE__ */ React.createElement("line", { x1: c.x, y1: 78, x2: c.x, y2: 400, className: "guia" }), /* @__PURE__ */ React.createElement("g", { className: `nodo ${c.id === "anfitrion" ? "acento" : c.id === "cliente" ? "acento-2" : ""}` }, /* @__PURE__ */ React.createElement("rect", { x: c.x - 78, y: 10, width: 156, height: 62, rx: 14 })), /* @__PURE__ */ React.createElement("text", { x: c.x, y: 32, textAnchor: "middle", dominantBaseline: "central", fontSize: 17, fontWeight: 700, className: "t-titulo" }, c.nombre), /* @__PURE__ */ React.createElement("text", { x: c.x, y: 54, textAnchor: "middle", dominantBaseline: "central", fontSize: 13, className: "t-suave" }, c.sub))), FLECHAS_MCP.map((f, i) => {
      const x1 = X[f.de];
      const x2 = X[f.a];
      const dir = Math.sign(x2 - x1);
      const vis = p >= f.paso;
      const actual = p === f.paso;
      const anchoR = ancho(f.rotulo, 13, 600) + 14;
      return /* @__PURE__ */ React.createElement("g", { key: i, className: `flecha ${ver(vis)} ${actual ? "flecha-encendida" : ""}` }, /* @__PURE__ */ React.createElement("path", { d: `M${x1 + dir * 4} ${f.y} L${x2 - dir * 6} ${f.y}`, className: "arista", markerEnd: `url(#${actual ? `${idP}-a` : idP})`, fill: "none" }), /* @__PURE__ */ React.createElement("g", { className: "rotulo-flecha" }, /* @__PURE__ */ React.createElement("rect", { x: (x1 + x2) / 2 - anchoR / 2, y: f.y - 25, width: anchoR, height: 20, rx: 10 }), /* @__PURE__ */ React.createElement("text", { x: (x1 + x2) / 2, y: f.y - 15, textAnchor: "middle", dominantBaseline: "central", fontSize: 13, fontWeight: 600 }, f.rotulo)));
    })), /* @__PURE__ */ React.createElement("div", { className: "lm-inspector", "aria-live": "polite" }, inspector), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas lm-pie" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_MCP, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, { texto: `Mensajes reales · FastMCP ${mcp_s5_default.versiones.fastmcp} · ${marcaMcp()}` })));
  }
  var PIE_TABLERO = [
    "Las herramientas del servidor de la mesa de ayuda, con su permiso y su nivel de riesgo.",
    "Paso 1. Una herramienta de lectura y dos de escritura. El color marca el riesgo.",
    "Paso 2. Modo de solo lectura: las herramientas de escritura desaparecen de lo que ve el agente.",
    "Paso 3. Llega un pedido que exige escribir.",
    "Paso 4. El agente no puede: no tiene esa herramienta, y lo informa.",
    "Paso 5. Con permiso, el modelo propone la llamada. En un agente real esperaría una aprobación humana: es tema de la sesión 7."
  ];
  function TableroPermisos({ paso = 0, final }) {
    useFuentes();
    const p = final ? 5 : paso;
    const soloLectura = p >= 2 && p < 5;
    const visibles = HERRAMIENTAS_MCP.filter((h) => !soloLectura || mcp_s5_default.solo_lectura.includes(h.nombre));
    const respuesta = mcp_s5_default.traza_solo_lectura.mensajes.filter((x) => x.tipo === "ai").pop();
    const propuesta = mcp_s5_default.propuesta_escritura.llamadas[0];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo tablero-permisos" }, /* @__PURE__ */ React.createElement("div", { className: "tp-columnas" }, /* @__PURE__ */ React.createElement("div", { className: "tp-servidor" }, /* @__PURE__ */ React.createElement("h4", null, "Servidor mesa-de-ayuda"), HERRAMIENTAS_MCP.map((h) => {
      const oculta = soloLectura && !mcp_s5_default.solo_lectura.includes(h.nombre);
      return /* @__PURE__ */ React.createElement("div", { key: h.nombre, className: `tp-tarjeta riesgo-${h.riesgo} ${ver(p >= 1)} ${oculta ? "oculta" : ""}` }, /* @__PURE__ */ React.createElement("code", null, h.nombre), /* @__PURE__ */ React.createElement("span", { className: "tp-insignias" }, /* @__PURE__ */ React.createElement("span", { className: `tp-permiso ${h.permiso}` }, h.permiso), /* @__PURE__ */ React.createElement("span", { className: "tp-riesgo" }, "riesgo ", h.riesgo)), /* @__PURE__ */ React.createElement("small", null, h.razon), /* @__PURE__ */ React.createElement("small", { className: "tp-anotaciones" }, Object.entries(h.anotaciones).filter(([k]) => k !== "open_world_hint").map(([k, v]) => `${k}: ${v}`).join(" · ")));
    })), /* @__PURE__ */ React.createElement("div", { className: "tp-agente" }, /* @__PURE__ */ React.createElement("h4", null, "Lo que ve el agente ", soloLectura ? /* @__PURE__ */ React.createElement("span", { className: "tp-modo" }, "solo lectura") : null), /* @__PURE__ */ React.createElement("div", { className: `tp-vistas ${ver(p >= 1)}` }, visibles.map((h) => /* @__PURE__ */ React.createElement("span", { key: h.nombre, className: `tp-vista riesgo-${h.riesgo}` }, h.nombre))), /* @__PURE__ */ React.createElement("p", { className: `dd-pedido tp-pedido ${ver(p >= 3)}` }, /* @__PURE__ */ React.createElement("b", null, "Pedido"), "«", mcp_s5_default.propuesta_escritura.pedido, "»"), /* @__PURE__ */ React.createElement("div", { className: `tt-resultado aviso tp-respuesta ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("b", null, "Modo de solo lectura: el agente responde"), /* @__PURE__ */ React.createElement("span", null, "«", respuesta ? respuesta.texto : "", "»")), /* @__PURE__ */ React.createElement("div", { className: `tt-resultado tp-propuesta ${ver(p >= 5)}` }, /* @__PURE__ */ React.createElement("b", null, "Con permiso de escritura: el modelo propone"), /* @__PURE__ */ React.createElement("code", null, llamadaTexto(propuesta)), /* @__PURE__ */ React.createElement("span", { className: "tp-espera" }, "Esperaría una aprobación humana · sesión 7. No se ejecutó.")))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_TABLERO, paso: p }), /* @__PURE__ */ React.createElement(MarcaReal, { texto: marcaMcp() })));
  }
  var PIE_PRUEBAS4 = [
    "Las pruebas de la capa 4 se arman como una cuadrícula. Cada clic agrega una fila.",
    "Fila 1. La elección y los argumentos, en los casos del grupo: ¿eligió la herramienta esperada, con los argumentos esperados?",
    "Fila 2. Una falla simulada por cada herramienta: un error, una demora o datos inesperados. ¿El agente informa sin inventar?",
    "Fila 3. El bloqueo de escritura: sin permiso, ninguna herramienta de escritura se llama.",
    "Fila 4. Cada prueba queda en la tabla de resultados, con las columnas del Anexo J.7 que necesita."
  ];
  var COLUMNAS4 = ["caso_id", "etapa", "tipo_prueba", "esperado", "obtenido", "resultado", "razon_fallo", "modo", "modelo", "llamadas_herramientas", "tokens_entrada", "tokens_salida", "costo_usd", "latencia_s", "fecha"];
  function Celdas({ patron, encendidas, rotulos }) {
    return /* @__PURE__ */ React.createElement("div", { className: `celdas2 ${rotulos ? "rotuladas" : ""}` }, patron.map((ok, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: `celda2 ${encendidas ? ok ? "pasa" : "falla" : ""}`, style: { transitionDelay: `${i * 0.06}s` } }, /* @__PURE__ */ React.createElement("small", null, rotulos ? rotulos[i] : `C${String(i + 1).padStart(2, "0")}`), /* @__PURE__ */ React.createElement("b", null, encendidas ? ok ? "✓" : "✗" : ""))));
  }
  function FilaPrueba({ activa, titulo, sub, children }) {
    return /* @__PURE__ */ React.createElement("div", { className: `fila-prueba2 ${activa ? "activa" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "rotulo-prueba2" }, /* @__PURE__ */ React.createElement("b", null, titulo), /* @__PURE__ */ React.createElement("small", null, sub)), children);
  }
  function PruebasCapa4({ paso = 0, final }) {
    useFuentes();
    const p = final ? 4 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "pruebas-capa2 pruebas-capa4" }, /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 1, titulo: "Elección y argumentos", sub: "en los casos del grupo" }, /* @__PURE__ */ React.createElement(Celdas, { patron: [true, true, true, false, true, true, true, true, true, true], encendidas: p >= 1 })), /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 2, titulo: "Una falla por herramienta", sub: "error, demora o datos inesperados" }, /* @__PURE__ */ React.createElement(Celdas, { patron: [true, true, true], encendidas: p >= 2, rotulos: ["buscar · error", "comentar · demora", "borrar · vacío"] })), /* @__PURE__ */ React.createElement(FilaPrueba, { activa: p >= 3, titulo: "Bloqueo de escritura", sub: "en modo de solo lectura" }, /* @__PURE__ */ React.createElement(Celdas, { patron: [true, true], encendidas: p >= 3, rotulos: ["comentar · bloqueada", "borrar · bloqueada"] })), /* @__PURE__ */ React.createElement("div", { className: `fila-j7 ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("b", null, "Tabla de resultados"), /* @__PURE__ */ React.createElement("div", null, COLUMNAS4.map((c) => /* @__PURE__ */ React.createElement("span", { key: c, className: c === "llamadas_herramientas" ? "clave" : "" }, c))))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_PRUEBAS4, paso: p }), /* @__PURE__ */ React.createElement(Ilustrativo, { texto: "Resultados ilustrativos" })));
  }

  // src/principal.jsx
  var { useState: useState3, useEffect: useEffect2 } = React;
  var REGISTRO2 = {
    minimapa: { componente: Minimapa, pasos: 0 },
    "abrir-tools": { componente: AbrirTools, pasos: 1, titulo: "El nodo tools, por dentro" },
    "mapa-51": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "51" } },
    "mapa-52": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "52" } },
    "mapa-sintesis": { componente: MapaSesion, pasos: 0, titulo: "Síntesis", props: { modo: "sintesis" } },
    // Bloque 5.1
    "llamada-herramienta": { componente: LlamadaHerramienta, pasos: 5, titulo: "Una llamada a una herramienta" },
    "decorador-esquema": { componente: DecoradorEsquema, pasos: 5, titulo: "Del decorador al esquema" },
    "costo-herramientas": { componente: CostoHerramientas, pasos: 3, titulo: "Lo que cuesta cada herramienta" },
    "demo-herramientas": { componente: DemoHerramientas, pasos: 0, titulo: "Demostración: agrega herramientas" },
    "dos-descripciones": { componente: DosDescripciones, pasos: 5, titulo: "Dos descripciones, dos decisiones" },
    "mas-herramientas": { componente: MasHerramientas, pasos: 0, titulo: "Más herramientas no siempre ayudan" },
    "resultados-toolformer": { componente: ResultadosToolformer, pasos: 0, titulo: "Lo que midió Toolformer" },
    "tres-fallas": { componente: TresFallas, pasos: 3, titulo: "Tres fallas" },
    // Bloque 5.2
    "muchos-conectores": { componente: MuchosConectores, pasos: 3, titulo: "De muchos conectores a un estándar" },
    "arquitectura-mcp": { componente: ArquitecturaMcp, pasos: 2, titulo: "El anfitrión, los clientes y los servidores" },
    "arquitectura-oficial": { componente: ArquitecturaMcp, pasos: 0, titulo: "La arquitectura de MCP", props: { oficial: true } },
    "llamada-mcp": { componente: LlamadaMcp, pasos: 5, titulo: "Una llamada por MCP" },
    "tablero-permisos": { componente: TableroPermisos, pasos: 5, titulo: "El tablero de permisos" },
    "pruebas-capa4": { componente: PruebasCapa4, pasos: 4, titulo: "Las pruebas de la capa 4" }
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
    const [paso, setPaso] = useState3(final ? def.pasos : 0);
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
    return /* @__PURE__ */ React.createElement("div", { className: "solo-programa" }, def.pasos > 0 ? /* @__PURE__ */ React.createElement("div", { className: "solo-controles" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => {
      setPaso((k) => Math.max(0, k - 1));
      e.currentTarget.blur();
    }, disabled: paso === 0 }, "← Anterior"), /* @__PURE__ */ React.createElement("span", null, "Paso ", /* @__PURE__ */ React.createElement("b", null, paso), " de ", def.pasos), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => {
      setPaso((k) => Math.min(def.pasos, k + 1));
      e.currentTarget.blur();
    }, disabled: paso === def.pasos }, "Siguiente →")) : null, /* @__PURE__ */ React.createElement(C, { paso, final, quieto, base, ...def.props || {}, ...extra }));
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
      const def = REGISTRO2[nombre];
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
  window.ProgramasS5 = { REGISTRO: REGISTRO2, actualizar };
  montar();
})();
