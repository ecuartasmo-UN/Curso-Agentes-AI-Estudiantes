(() => {
  // src/comun.jsx
  var { useState, useEffect } = React;
  var suave = (c, pct = 18) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;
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
  function Pie({ textos, paso }) {
    const t = textos[Math.min(paso, textos.length - 1)];
    return /* @__PURE__ */ React.createElement("p", { className: "pie-programa", "aria-live": "polite" }, t);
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
  var CAPAS_MAPA = [
    { id: "instrucciones", nombre: "Instrucciones", c: "var(--t2)" },
    { id: "conversacion", nombre: "Conversación", c: "var(--t1)" },
    { id: "resultados", nombre: "Resultados de herramientas", c: "var(--t4)" },
    { id: "documentos", nombre: "Documentos recuperados", c: "var(--t5)" },
    { id: "memoria", nombre: "Memoria", c: "var(--t3)" }
  ];
  var CONTROLES = [
    { id: "recortar", nombre: "Recortar", capa: "conversacion", dy: -10 },
    { id: "resumir", nombre: "Resumir", capa: "conversacion", dy: 12 },
    { id: "limitar", nombre: "Limitar", capa: "resultados", dy: 0 },
    { id: "recuperar", nombre: "Recuperar", capa: "documentos", dy: 0 },
    { id: "recordar", nombre: "Recordar", capa: "memoria", dy: 0 }
  ];
  var VENTANA = { x: 330, y: 14, w: 470, h: 352 };
  var CAPA_X = 350;
  var CAPA_W = 430;
  var CAPA_H = 48;
  var capaY = (i) => 66 + i * 58;
  function Capa({ i, capa: capa2, encendida, apagada }) {
    const y = capaY(i);
    const px = pxQueCabe(capa2.nombre, 22, CAPA_W - 30, 700, "Space Grotesk");
    return /* @__PURE__ */ React.createElement("g", { className: `capa-mapa ${apagada ? "nodo-apagado" : ""}`, style: { transition: "opacity .45s ease" } }, /* @__PURE__ */ React.createElement(
      "rect",
      {
        x: CAPA_X,
        y,
        width: CAPA_W,
        height: CAPA_H,
        rx: 12,
        fill: suave(capa2.c, encendida ? 34 : 16),
        stroke: capa2.c,
        strokeWidth: encendida ? 3.5 : 2,
        style: { filter: encendida ? `drop-shadow(0 0 8px ${capa2.c})` : "none", transition: "all .45s ease" }
      }
    ), /* @__PURE__ */ React.createElement("text", { x: CAPA_X + CAPA_W / 2, y: y + CAPA_H / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: px, className: "t-titulo" }, capa2.nombre));
  }
  function Ventana({ encendidos = [], conControles = true, conModelo = true, idPunta, rotuloLimite = "el borde: el límite de tokens" }) {
    const algo = encendidos.length > 0;
    const on = (id) => encendidos.includes(id);
    const modelo = nodo(1e3, 190, 210, 104);
    const bordeV = nodo(VENTANA.x + VENTANA.w / 2, VENTANA.y + VENTANA.h / 2, VENTANA.w, VENTANA.h);
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(
      "rect",
      {
        x: VENTANA.x,
        y: VENTANA.y,
        width: VENTANA.w,
        height: VENTANA.h,
        rx: 22,
        fill: "none",
        stroke: on("ventana") ? "var(--acento)" : "var(--texto-tenue)",
        strokeWidth: on("ventana") ? 4 : 2.5,
        strokeDasharray: on("ventana") ? "none" : "10 7",
        style: { transition: "all .45s ease", filter: on("ventana") ? "drop-shadow(0 0 10px var(--acento))" : "none" }
      }
    ), /* @__PURE__ */ React.createElement("text", { x: VENTANA.x + 22, y: VENTANA.y + 28, dominantBaseline: "central", fontSize: 21, className: `t-titulo ${on("ventana") ? "t-acento" : ""}` }, "Ventana de contexto"), /* @__PURE__ */ React.createElement(Chip, { x: VENTANA.x + VENTANA.w - 118, y: VENTANA.y + 28, texto: rotuloLimite, px: 13, clase: on("ventana") ? "chip-acento" : "chip-tenue" }), CAPAS_MAPA.map((c, i) => /* @__PURE__ */ React.createElement(Capa, { key: c.id, i, capa: c, encendida: on(c.id), apagada: algo && !on(c.id) && !on("ventana") })), conControles ? /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("text", { x: 120, y: 44, textAnchor: "middle", dominantBaseline: "central", fontSize: 19, className: "t-titulo t-suave" }, "Controles"), CONTROLES.map((k, i) => {
      const y = 104 + i * 56;
      const n = nodo(120, y, 186, 44, "pildora");
      const ic = CAPAS_MAPA.findIndex((c) => c.id === k.capa);
      const destino = { x: CAPA_X, y: capaY(ic) + CAPA_H / 2 + k.dy, w: 0, h: 0, forma: "punto" };
      const encendido = on(k.id);
      return /* @__PURE__ */ React.createElement("g", { key: k.id, className: algo && !encendido ? "nodo-apagado" : "", style: { transition: "opacity .45s ease" } }, /* @__PURE__ */ React.createElement(Flecha, { de: n, a: destino, idPunta, clase: encendido ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n, titulo: k.nombre, px: 20, clase: encendido ? "acento nodo-encendido" : "" }));
    })) : null, conModelo ? /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: bordeV, a: modelo, idPunta, rotulo: "en cada paso", clase: on("modelo") ? "flecha-encendida" : "" }), /* @__PURE__ */ React.createElement(Nodo, { n: modelo, titulo: "model", sub: "el nodo de la sesión 4", px: 26, pxSub: 15, clase: on("modelo") ? "acento nodo-encendido" : "acento" })) : null);
  }
  var PIE_MAPA = {
    61: [
      "El contexto de un paso: lo que el nodo model lee antes de responder. Su borde es el límite de tokens.",
      "Hoy: la ventana, lo que la llena y tres controles para comprimir: recortar, resumir y limitar."
    ],
    62: [
      "El mismo mapa del bloque 6.1: la ventana de un paso, sus capas y sus controles.",
      "Hoy: los documentos que se recuperan y la memoria que se recuerda entre conversaciones."
    ],
    sintesis: ["Todo lo que entra al contexto de un paso, y los cinco controles que deciden qué entra."]
  };
  function MapaSesion({ paso = 0, final, modo = "61" }) {
    useFuentes();
    const idP = useIdSvg("punta-mapa");
    const p = final ? 1 : paso;
    let encendidos = [];
    if (modo === "sintesis") encendidos = [
      "ventana",
      "instrucciones",
      "conversacion",
      "resultados",
      "documentos",
      "memoria",
      "recortar",
      "resumir",
      "limitar",
      "recuperar",
      "recordar",
      "modelo"
    ];
    else if (p >= 1 && modo === "61") encendidos = ["ventana", "conversacion", "resultados", "recortar", "resumir", "limitar"];
    else if (p >= 1 && modo === "62") encendidos = ["documentos", "memoria", "recuperar", "recordar"];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama mapa-sesion",
        viewBox: "0 0 1160 380",
        role: "img",
        "aria-label": "El contexto de un paso: una ventana con instrucciones, conversación, resultados de herramientas, documentos recuperados y memoria. Alrededor, los controles recortar, resumir, limitar, recuperar y recordar. Todo va al nodo model."
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement(Ventana, { encendidos, idPunta: idP })
    ), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_MAPA[modo] || PIE_MAPA[61], paso: modo === "sintesis" ? 0 : p }));
  }
  function CicloS4({ idPunta }) {
    const N = {
      pedido: nodo(150, 110, 150, 62, "pildora"),
      modelo: nodo(390, 110, 170, 84),
      decision: nodo(660, 110, 230, 128, "rombo"),
      herramientas: nodo(660, 282, 210, 76),
      respuesta: nodo(960, 110, 220, 70, "pildora")
    };
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement(Flecha, { de: N.pedido, a: N.modelo, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.modelo, a: N.decision, idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.respuesta, rotulo: "no", idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.decision, a: N.herramientas, rotulo: "sí", idPunta }), /* @__PURE__ */ React.createElement(Flecha, { de: N.herramientas, a: N.modelo, curva: -70, rotulo: "resultado", idPunta }), /* @__PURE__ */ React.createElement(Nodo, { n: N.pedido, titulo: "Pedido", px: 21 }), /* @__PURE__ */ React.createElement(Nodo, { n: N.modelo, titulo: "model", sub: "decide el paso", px: 24, pxSub: 14, clase: "acento nodo-encendido" }), /* @__PURE__ */ React.createElement(Nodo, { n: N.decision, titulo: ["¿Pidió una", "herramienta?"], px: 19 }), /* @__PURE__ */ React.createElement(Nodo, { n: N.herramientas, titulo: "tools", sub: "corre las herramientas", px: 22, pxSub: 14 }), /* @__PURE__ */ React.createElement(Nodo, { n: N.respuesta, titulo: "Respuesta final", px: 20 }));
  }
  var PIE_ABRIR = [
    "En la sesión 4, el ciclo de un agente tenía un nodo model: allí el modelo decide cada paso.",
    "Hoy abrimos ese nodo. En cada paso, el modelo lee una ventana: instrucciones, conversación, resultados, documentos y memoria."
  ];
  function AbrirModel({ paso = 0, final, quieto }) {
    useFuentes();
    const idP = useIdSvg("punta-abrir");
    const p = final ? 1 : paso;
    const origen = "390px 110px";
    const transicion = quieto ? "none" : "transform 1.1s cubic-bezier(.4, 0, .2, 1), opacity .9s ease";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama mapa-sesion",
        viewBox: "0 0 1160 380",
        role: "img",
        "aria-label": p >= 1 ? "El nodo model de la sesión 4, abierto: la ventana de contexto de un paso" : "El ciclo de un agente de la sesión 4, con su nodo model"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement("g", { style: { transformOrigin: origen, transform: p >= 1 ? "scale(3.4)" : "none", opacity: p >= 1 ? 0 : 1, transition: transicion } }, /* @__PURE__ */ React.createElement(CicloS4, { idPunta: idP }), /* @__PURE__ */ React.createElement(Chip, { x: 390, y: 198, texto: "El nodo model de la sesión 4", px: 15, clase: "chip-acento" })),
      /* @__PURE__ */ React.createElement("g", { style: { transformOrigin: origen, transform: p >= 1 ? "none" : "scale(0.16)", opacity: p >= 1 ? 1 : 0, transition: transicion } }, /* @__PURE__ */ React.createElement(Ventana, { encendidos: [], conControles: false, idPunta: idP }))
    ), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ABRIR, paso: p }));
  }
  var MINI = [
    { id: "instrucciones", corto: "Instrucciones", c: "var(--t2)" },
    { id: "conversacion", corto: "Conversación", c: "var(--t1)" },
    { id: "resultados", corto: "Resultados", c: "var(--t4)" },
    { id: "documentos", corto: "Documentos", c: "var(--t5)" },
    { id: "memoria", corto: "Memoria", c: "var(--t3)" },
    { id: "controles", corto: "Controles", c: "var(--acento)" }
  ];
  function Minimapa({ resaltar = "" }) {
    useFuentes();
    const activos = resaltar.split(",").map((s) => s.trim()).filter(Boolean);
    const gap = 14;
    const separacion = 30;
    const w = (1200 - gap * 4 - separacion - 12) / MINI.length;
    const y0 = 10;
    const h = 56;
    const xDe = (i) => 6 + i * (w + gap) + (i === 5 ? separacion - gap : 0);
    const ventanaOn = activos.includes("ventana");
    return /* @__PURE__ */ React.createElement("svg", { className: "diagrama minimapa", viewBox: "0 0 1200 76", role: "img", "aria-label": `Mapa de la sesión. Esta parte: ${activos.join(", ")}` }, /* @__PURE__ */ React.createElement(
      "rect",
      {
        x: 1,
        y: y0 - 7,
        width: xDe(4) + w + 4,
        height: h + 14,
        rx: 18,
        fill: "none",
        stroke: ventanaOn ? "var(--acento)" : "var(--texto-tenue)",
        strokeWidth: ventanaOn ? 3.5 : 2,
        strokeDasharray: ventanaOn ? "none" : "8 6",
        className: ventanaOn ? "" : "mini-apagado"
      }
    ), MINI.map((n, i) => {
      const on = activos.includes(n.id) || ventanaOn && i < 5;
      const px = Math.min(24, pxQueCabe(n.corto, 24, w - 18, 700, "Space Grotesk"));
      return /* @__PURE__ */ React.createElement("g", { key: n.id, className: on ? "mini-activo" : "mini-apagado" }, /* @__PURE__ */ React.createElement("rect", { x: xDe(i), y: y0, width: w, height: h, rx: 14, fill: suave(n.c, on ? 30 : 12), stroke: n.c, strokeWidth: on ? 3 : 1.6 }), /* @__PURE__ */ React.createElement("text", { x: xDe(i) + w / 2, y: y0 + h / 2, textAnchor: "middle", dominantBaseline: "central", fontSize: px, className: "t-titulo" }, n.corto));
    }));
  }

  // ../ejemplos/datos/contexto_s6.json
  var contexto_s6_default = {
    generado: "2026-12-02T10:20:10",
    tokenizer: "tiktoken 0.14.0, o200k_base",
    precios: {
      entrada: 0.1,
      salida: 0.5,
      entrada_larga: 0.5,
      salida_larga: 2.5,
      umbral: 1e5
    },
    controles: {
      recortar_mensajes: 8,
      resumir_disparador: 8e3,
      resumir_conserva_mensajes: 4,
      limite_lineas: 20,
      borrar_disparador: 6e3,
      borrar_conserva: 1
    },
    instrucciones: "Eres el asistente de soporte de FotoNube, una app de fotos. Ayudas al equipo de soporte a resolver tickets. Usa la herramienta buscar_en_registros para revisar los registros de sincronización. Responde en español, en una o dos oraciones.",
    memoria: "Memoria del equipo de soporte: el equipo trabaja con la versión 4.2 de la app. Las notas de cierre van en una oración.",
    pregunta_final: "Listo, el arreglo funcionó. Escribe la nota de cierre del ticket en una oración, con el número del ticket, la versión de la app y el código del error.",
    datos_clave: [
      "T-4127",
      "4.2.1",
      "E-2041"
    ],
    conversacion: [
      {
        rol: "usuario",
        texto: "Abro el ticket T-4127. Un cliente reporta que la app se cierra al sincronizar un álbum grande. Usa la versión 4.2.1 de FotoNube en Android 15, y el mensaje de error es E-2041."
      },
      {
        rol: "asistente",
        texto: "Entendido: ticket T-4127, versión 4.2.1 en Android 15 y error E-2041. Voy a buscar ese error en los registros de sincronización."
      },
      {
        rol: "herramienta",
        texto: "E-2041"
      },
      {
        rol: "asistente",
        texto: "Los registros muestran varias fallas E-2041 en el álbum A-7781, que tiene 3 412 fotos. Todas dicen «conflicto de versión del álbum»."
      },
      {
        rol: "usuario",
        texto: "¿Pasa con otros álbumes del mismo cliente, o solo con ese?"
      },
      {
        rol: "asistente",
        texto: "Solo con el álbum A-7781: los demás álbumes sincronizan sus lotes sin errores. El problema parece estar en ese álbum grande."
      },
      {
        rol: "usuario",
        texto: "Revisa si hay avisos de red mientras sincroniza. El cliente dice que su conexión es estable."
      },
      {
        rol: "herramienta",
        texto: "net.cliente"
      },
      {
        rol: "asistente",
        texto: "Hay reintentos de red con latencias de hasta cinco segundos, pero ninguno termina en error. La red no explica el cierre de la app."
      },
      {
        rol: "usuario",
        texto: "¿Y la memoria del teléfono? Algunos equipos cierran apps que usan mucha memoria."
      },
      {
        rol: "herramienta",
        texto: "app.memoria"
      },
      {
        rol: "asistente",
        texto: "El uso de memoria llega a 890 MB, muy cerca del límite de 900 MB. Eso pasa justo mientras sincroniza el álbum grande."
      },
      {
        rol: "usuario",
        texto: "Le pedí al cliente que borrara la caché de la app y que volviera a intentar. ¿Qué ves ahora?"
      },
      {
        rol: "asistente",
        texto: "Si borró la caché, los lotes nuevos deberían empezar desde el lote 1. Cuando tengas la hora del nuevo intento, reviso esas líneas."
      },
      {
        rol: "usuario",
        texto: "Lo intentó a las 9:40. También desactivó el ahorro de batería, por si acaso."
      },
      {
        rol: "asistente",
        texto: "Con el ahorro de batería apagado, el sistema no debería pausar la sincronización. Si el cierre sigue, el problema está en la app y no en el teléfono."
      },
      {
        rol: "usuario",
        texto: "Volvió a fallar. ¿Hay un arreglo publicado para este conflicto de versión?"
      },
      {
        rol: "asistente",
        texto: "El pull request #241 corrige un cierre parecido, pero al subir fotos desde la galería. No encuentro un arreglo publicado para el conflicto de versión en álbumes grandes."
      },
      {
        rol: "usuario",
        texto: "Entonces probemos dividir el álbum. ¿Cuántas fotos debería tener cada parte?"
      },
      {
        rol: "asistente",
        texto: "Las fallas aparecen solo en el álbum de 3 412 fotos. Dividirlo en partes de 1 000 fotos dejaría cada una lejos del límite de memoria."
      },
      {
        rol: "usuario",
        texto: "El cliente dividió el álbum en cuatro partes y sincronizó la primera. Busca errores nuevos."
      },
      {
        rol: "herramienta",
        texto: "ERROR"
      },
      {
        rol: "asistente",
        texto: "Las únicas líneas de error son las del álbum original, antes de dividirlo. Las partes nuevas todavía no muestran errores."
      },
      {
        rol: "usuario",
        texto: "Revisa todas las líneas del registro de hoy, para estar seguros de que no hay nada más."
      },
      {
        rol: "herramienta",
        texto: ""
      },
      {
        rol: "asistente",
        texto: "Revisé las 3 000 líneas: los errores se concentran en el álbum original, y las partes nuevas sincronizan sin fallas."
      },
      {
        rol: "usuario",
        texto: "Ya sincronizaron las cuatro partes sin errores."
      },
      {
        rol: "asistente",
        texto: "Perfecto: con las cuatro partes, la sincronización terminó sin fallas ni cierres. El arreglo funcionó."
      },
      {
        rol: "usuario",
        texto: "Listo, el arreglo funcionó. Escribe la nota de cierre del ticket en una oración, con el número del ticket, la versión de la app y el código del error."
      }
    ],
    resultados_herramienta: [
      {
        consulta: "E-2041",
        lineas: 139,
        tokens: 5420,
        primeras: [
          "2026-11-28 09:02:13 ERROR sync.worker album=A-7781 fotos=3412 lote=5/48 E-2041 conflicto de versión del álbum",
          "2026-11-28 09:05:08 ERROR sync.worker album=A-7781 fotos=3412 lote=14/48 E-2041 conflicto de versión del álbum",
          "2026-11-28 09:07:49 ERROR sync.worker album=A-7781 fotos=3412 lote=32/48 E-2041 conflicto de versión del álbum"
        ]
      },
      {
        consulta: "net.cliente",
        lineas: 180,
        tokens: 6119,
        primeras: [
          "2026-11-28 09:00:00 WARN  net.cliente reintento=3 latencia_ms=3068 lote=45/48",
          "2026-11-28 09:01:03 WARN  net.cliente reintento=3 latencia_ms=3906 lote=13/48",
          "2026-11-28 09:03:58 WARN  net.cliente reintento=2 latencia_ms=5015 lote=10/48"
        ]
      },
      {
        consulta: "app.memoria",
        lineas: 81,
        tokens: 2510,
        primeras: [
          "2026-11-28 09:03:44 WARN  app.memoria uso_mb=734 limite_mb=900 album=A-7781",
          "2026-11-28 09:05:01 WARN  app.memoria uso_mb=838 limite_mb=900 album=A-7781",
          "2026-11-28 09:08:24 WARN  app.memoria uso_mb=815 limite_mb=900 album=A-7781"
        ]
      },
      {
        consulta: "ERROR",
        lineas: 139,
        tokens: 5420,
        primeras: [
          "2026-11-28 09:02:13 ERROR sync.worker album=A-7781 fotos=3412 lote=5/48 E-2041 conflicto de versión del álbum",
          "2026-11-28 09:05:08 ERROR sync.worker album=A-7781 fotos=3412 lote=14/48 E-2041 conflicto de versión del álbum",
          "2026-11-28 09:07:49 ERROR sync.worker album=A-7781 fotos=3412 lote=32/48 E-2041 conflicto de versión del álbum"
        ]
      },
      {
        consulta: "",
        lineas: 3e3,
        tokens: 97251,
        primeras: [
          "2026-11-28 09:00:00 WARN  net.cliente reintento=3 latencia_ms=3068 lote=45/48",
          "2026-11-28 09:00:07 INFO  sync.worker album=A-7781 lote=30/48 subidas=22 ok",
          "2026-11-28 09:00:14 INFO  sync.worker album=A-6420 lote=9/48 subidas=32 ok"
        ]
      }
    ],
    antes_del_modelo: [
      "human      55 tokens",
      "ai         51 tokens",
      "tool     5420 tokens",
      "ai         37 tokens",
      "human      16 tokens",
      "ai         30 tokens",
      "human       5 tokens"
    ],
    resumen_tokens: 191,
    pasos: {
      sin_control: [
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 55,
          resultados: 0,
          resumen: 0,
          total: 139,
          costo_usd: 439e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 106,
          resultados: 5420,
          resumen: 0,
          total: 5610,
          costo_usd: 591e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 159,
          resultados: 5420,
          resumen: 0,
          total: 5663,
          costo_usd: 5963e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 210,
          resultados: 5420,
          resumen: 0,
          total: 5714,
          costo_usd: 6014e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 222,
          resultados: 11539,
          resumen: 0,
          total: 11845,
          costo_usd: 12145e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 269,
          resultados: 11539,
          resumen: 0,
          total: 11892,
          costo_usd: 12192e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 281,
          resultados: 14049,
          resumen: 0,
          total: 14414,
          costo_usd: 14714e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 336,
          resultados: 14049,
          resumen: 0,
          total: 14469,
          costo_usd: 14769e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 391,
          resultados: 14049,
          resumen: 0,
          total: 14524,
          costo_usd: 14824e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 443,
          resultados: 14049,
          resumen: 0,
          total: 14576,
          costo_usd: 14876e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 495,
          resultados: 14049,
          resumen: 0,
          total: 14628,
          costo_usd: 14928e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 550,
          resultados: 14049,
          resumen: 0,
          total: 14683,
          costo_usd: 14983e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 560,
          resultados: 19469,
          resumen: 0,
          total: 20113,
          costo_usd: 20413e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 604,
          resultados: 19469,
          resumen: 0,
          total: 20157,
          costo_usd: 20457e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 613,
          resultados: 116720,
          resumen: 0,
          total: 117417,
          costo_usd: 0.0588585
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 653,
          resultados: 116720,
          resumen: 0,
          total: 117457,
          costo_usd: 0.0588785
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 714,
          resultados: 116720,
          resumen: 0,
          total: 117518,
          costo_usd: 0.058909
        }
      ],
      recortar: [
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 55,
          resultados: 0,
          resumen: 0,
          total: 139,
          costo_usd: 439e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 106,
          resultados: 5420,
          resumen: 0,
          total: 5610,
          costo_usd: 591e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 159,
          resultados: 5420,
          resumen: 0,
          total: 5663,
          costo_usd: 5963e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 210,
          resultados: 5420,
          resumen: 0,
          total: 5714,
          costo_usd: 6014e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 79,
          resultados: 6119,
          resumen: 0,
          total: 6282,
          costo_usd: 6582e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 126,
          resultados: 6119,
          resumen: 0,
          total: 6329,
          costo_usd: 6629e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 92,
          resultados: 8629,
          resumen: 0,
          total: 8805,
          costo_usd: 9105e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 84,
          resultados: 2510,
          resumen: 0,
          total: 2678,
          costo_usd: 2978e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 139,
          resultados: 2510,
          resumen: 0,
          total: 2733,
          costo_usd: 3033e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 133,
          resultados: 0,
          resumen: 0,
          total: 217,
          costo_usd: 517e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 185,
          resultados: 0,
          resumen: 0,
          total: 269,
          costo_usd: 569e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 182,
          resultados: 0,
          resumen: 0,
          total: 266,
          costo_usd: 566e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 134,
          resultados: 5420,
          resumen: 0,
          total: 5638,
          costo_usd: 5938e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 126,
          resultados: 5420,
          resumen: 0,
          total: 5630,
          costo_usd: 593e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 82,
          resultados: 102671,
          resumen: 0,
          total: 102837,
          costo_usd: 0.0515685
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 69,
          resultados: 97251,
          resumen: 0,
          total: 97404,
          costo_usd: 97704e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 130,
          resultados: 97251,
          resumen: 0,
          total: 97465,
          costo_usd: 97765e-7
        }
      ],
      resumir: [
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 55,
          resultados: 0,
          resumen: 0,
          total: 139,
          costo_usd: 439e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 106,
          resultados: 5420,
          resumen: 0,
          total: 5610,
          costo_usd: 591e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 159,
          resultados: 5420,
          resumen: 0,
          total: 5663,
          costo_usd: 5963e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 210,
          resultados: 5420,
          resumen: 0,
          total: 5714,
          costo_usd: 6014e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 63,
          resultados: 6119,
          resumen: 191,
          total: 6457,
          costo_usd: 6757e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 110,
          resultados: 6119,
          resumen: 191,
          total: 6504,
          costo_usd: 6804e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 59,
          resultados: 2510,
          resumen: 191,
          total: 2844,
          costo_usd: 3144e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 114,
          resultados: 2510,
          resumen: 191,
          total: 2899,
          costo_usd: 3199e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 169,
          resultados: 2510,
          resumen: 191,
          total: 2954,
          costo_usd: 3254e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 221,
          resultados: 2510,
          resumen: 191,
          total: 3006,
          costo_usd: 3306e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 273,
          resultados: 2510,
          resumen: 191,
          total: 3058,
          costo_usd: 3358e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 328,
          resultados: 2510,
          resumen: 191,
          total: 3113,
          costo_usd: 3413e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 65,
          resultados: 5420,
          resumen: 191,
          total: 5760,
          costo_usd: 606e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 109,
          resultados: 5420,
          resumen: 191,
          total: 5804,
          costo_usd: 6104e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 53,
          resultados: 97251,
          resumen: 191,
          total: 97579,
          costo_usd: 97879e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 49,
          resultados: 97251,
          resumen: 191,
          total: 97575,
          costo_usd: 97875e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 101,
          resultados: 0,
          resumen: 191,
          total: 376,
          costo_usd: 676e-7
        }
      ],
      limitar: [
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 55,
          resultados: 0,
          resumen: 0,
          total: 139,
          costo_usd: 439e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 106,
          resultados: 796,
          resumen: 0,
          total: 986,
          costo_usd: 1286e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 159,
          resultados: 796,
          resumen: 0,
          total: 1039,
          costo_usd: 1339e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 210,
          resultados: 796,
          resumen: 0,
          total: 1090,
          costo_usd: 139e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 222,
          resultados: 1492,
          resumen: 0,
          total: 1798,
          costo_usd: 2098e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 269,
          resultados: 1492,
          resumen: 0,
          total: 1845,
          costo_usd: 2145e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 281,
          resultados: 2128,
          resumen: 0,
          total: 2493,
          costo_usd: 2793e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 336,
          resultados: 2128,
          resumen: 0,
          total: 2548,
          costo_usd: 2848e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 391,
          resultados: 2128,
          resumen: 0,
          total: 2603,
          costo_usd: 2903e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 443,
          resultados: 2128,
          resumen: 0,
          total: 2655,
          costo_usd: 2955e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 495,
          resultados: 2128,
          resumen: 0,
          total: 2707,
          costo_usd: 3007e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 550,
          resultados: 2128,
          resumen: 0,
          total: 2762,
          costo_usd: 3062e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 560,
          resultados: 2924,
          resumen: 0,
          total: 3568,
          costo_usd: 3868e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 604,
          resultados: 2924,
          resumen: 0,
          total: 3612,
          costo_usd: 3912e-7
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 613,
          resultados: 3593,
          resumen: 0,
          total: 4290,
          costo_usd: 459e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 653,
          resultados: 3593,
          resumen: 0,
          total: 4330,
          costo_usd: 463e-6
        },
        {
          instrucciones: 54,
          memoria: 30,
          conversacion: 714,
          resultados: 3593,
          resumen: 0,
          total: 4391,
          costo_usd: 4691e-7
        }
      ]
    }
  };

  // ../ejemplos/datos/contexto_reales_s6.json
  var contexto_reales_s6_default = {
    modelo: "claude-haiku-5-5",
    fecha: "2026-12-02",
    modo: "en vivo",
    parametros: {
      max_tokens: 512,
      timeout: 60,
      max_retries: 2,
      thinking: {
        type: "disabled"
      }
    },
    conteo_anthropic_ultima_llamada_sin_control: 167567,
    respuestas: {
      sin_control: {
        nota: "T-4127 (FotoNube 4.2.1, Android 15, error E-2041): el cierre al sincronizar el álbum A-7781 de 3 412 fotos se resolvió dividiéndolo en cuatro partes, que sincronizaron sin errores.",
        conserva: {
          "T-4127": true,
          "4.2.1": true,
          "E-2041": true
        },
        resumen: null,
        llamadas: [
          {
            entrada: 167578,
            salida: 91
          }
        ],
        tokens_ultima_llamada: {
          entrada: 167578,
          salida: 91
        },
        costo_usd: 0.084016,
        latencia_s: 1.65,
        herramientas_llamadas: [
          "buscar_en_registros",
          "buscar_en_registros",
          "buscar_en_registros"
        ]
      },
      recortar: {
        nota: 'Necesito corregir mi respuesta anterior: no revisé todas las líneas del registro, la búsqueda devolvió un volcado de cerca de 3 000 líneas y no tengo garantía de haberlas analizado todas, aunque sí vi errores repetidos E-2041 en el álbum A-7781. Además, no tengo el número del ticket en esta conversación, así que no puedo completarlo sin inventarlo.\n\nPara la nota de cierre, necesito que me confirmes el número del ticket. La versión de la app es la 4.2 y el código del error es E-2041 (conflicto de versión del álbum), así que la nota quedaría así:\n\n"Ticket [número]: sincronización de FotoNube 4.2 con error E-2041 (conflicto de versión del álbum en A-7781) resuelta; las cuatro partes se sincronizaron sin errores."',
        conserva: {
          "T-4127": false,
          "4.2.1": false,
          "E-2041": true
        },
        resumen: null,
        llamadas: [
          {
            entrada: 137947,
            salida: 294
          }
        ],
        tokens_ultima_llamada: {
          entrada: 137947,
          salida: 294
        },
        costo_usd: 0.069709,
        latencia_s: 2.28,
        herramientas_llamadas: [
          "buscar_en_registros"
        ]
      },
      resumir_por_defecto: {
        nota: "No tengo el número del ticket ni el código del error en esta conversación, y el resumen anterior tampoco los incluye. Pásame ambos datos y escribo la nota de cierre en una oración, con la versión 4.2 de la app.",
        conserva: {
          "T-4127": false,
          "4.2.1": false,
          "E-2041": false
        },
        resumen: "Previous conversation was too long to summarize.",
        llamadas: [
          {
            entrada: 749,
            salida: 80
          }
        ],
        tokens_ultima_llamada: {
          entrada: 749,
          salida: 80
        },
        costo_usd: 115e-6,
        latencia_s: 0.94,
        herramientas_llamadas: []
      },
      resumir_toda_la_conversacion: {
        nota: "T-4127 (FotoNube 4.2.1): el cierre al sincronizar el álbum A-7781 con el error E-2041 «conflicto de versión del álbum» se resolvió dividiendo el álbum en cuatro partes, que ya sincronizaron sin errores; no hay arreglo publicado para este conflicto, así que conviene seguir el caso si reaparece.",
        conserva: {
          "T-4127": true,
          "4.2.1": true,
          "E-2041": true
        },
        resumen: "Ticket T-4127: la app FotoNube 4.2.1 (Android 15) se cierra al sincronizar el álbum A-7781 (3 412 fotos, 48 lotes) con el error E-2041 «conflicto de versión del álbum». Los demás álbumes del cliente (A-6420, A-5133) sincronizan sin errores. Los avisos de red (net.cliente) no terminan en error, y la memoria llega a 890 MB frente a un límite de 900 MB durante la sincronización de A-7781. Borrar caché y desactivar el ahorro de batería no lo resolvió; dividir el álbum en cuatro partes permitió sincronizar la primera sin errores nuevos, aunque no se revisó si las demás partes fallan. No hay arreglo publicado para este conflicto (el PR #241 corresponde a un cierre distinto al subir desde galería).",
        llamadas: [
          {
            entrada: 167140,
            salida: 301
          },
          {
            entrada: 1034,
            salida: 130
          }
        ],
        tokens_ultima_llamada: {
          entrada: 1034,
          salida: 130
        },
        costo_usd: 0.084491,
        latencia_s: 3.25,
        herramientas_llamadas: []
      },
      limitar: {
        nota: "T-4127 (FotoNube 4.2.1, Android 15): el cierre al sincronizar el álbum A-7781 con error E-2041 se resolvió dividiendo el álbum de 3 412 fotos en cuatro partes, que ahora sincronizan sin errores.",
        conserva: {
          "T-4127": true,
          "4.2.1": true,
          "E-2041": true
        },
        resumen: null,
        llamadas: [
          {
            entrada: 7325,
            salida: 96
          }
        ],
        tokens_ultima_llamada: {
          entrada: 7325,
          salida: 96
        },
        costo_usd: 781e-6,
        latencia_s: 0.83,
        herramientas_llamadas: [
          "buscar_en_registros",
          "buscar_en_registros",
          "buscar_en_registros"
        ]
      }
    },
    costo_total_usd: 0.239112
  };

  // ../ejemplos/datos/conocimiento_s6.json
  var conocimiento_s6_default = {
    generado: "2026-12-02T10:30:32",
    tokenizer: "tiktoken 0.14.0, o200k_base",
    busqueda: "BM25 (Okapi), k1 = 1.5 y b = 0.75, sobre las palabras sin tildes ni palabras vacías",
    k: 3,
    precios: {
      entrada: 0.1,
      salida: 0.5,
      entrada_larga: 0.5,
      salida_larga: 2.5,
      umbral: 1e5
    },
    instrucciones_rag: "Eres el asistente de soporte de FotoNube, una app de fotos. Responde con la documentación de su API: usa la herramienta buscar_documentos. Cita el documento de cada dato entre corchetes, como [limites.md]. Si la documentación no trae el dato, di que no lo sabes. Si dos documentos se contradicen, dilo. Responde en español, en una o dos oraciones.",
    instrucciones_memoria: "Eres el asistente de soporte de FotoNube, una app de fotos. Si el equipo te cuenta un dato de su trabajo, guárdalo con guardar_en_memoria. Al empezar, lee la memoria con leer_memoria si la pregunta la necesita. Responde con la documentación de la API: usa buscar_documentos y cita el documento entre corchetes. Nunca guardes datos personales. Responde en español, en una o dos oraciones.",
    documentos: {
      "autenticacion.md": {
        texto: "# Autenticación\n\nLa API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization.\n\nUn token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001.\n\nPara renovarlo sin pedir otra vez la contraseña, usa el token de renovación con POST /v2/auth/renovar.\nEl token de renovación dura 30 días.",
        tokens: 84
      },
      "limites.md": {
        texto: "# Límites de uso\n\nCada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429.\n\nTambién hay un límite de 1 000 fotos por hora para cada app.\n\nEl encabezado Retry-After dice cuántos segundos esperar antes de volver a intentar.",
        tokens: 66
      },
      "subir_fotos.md": {
        texto: "# Subir fotos\n\nPara subir una foto, usa POST /v2/fotos con el archivo y el id del álbum.\n\nCada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC.\n\nSi el archivo pesa más de 25 MB, la API responde con el error E-3002.",
        tokens: 69
      },
      "albumes.md": {
        texto: "# Álbumes\n\nUn álbum puede tener como máximo 5 000 fotos. Para crear un álbum, usa POST /v2/albumes con su nombre.\n\nLos álbumes compartidos aceptan hasta 20 colaboradores.\n\nPara mover fotos entre álbumes, usa PATCH /v2/fotos con el id del álbum de destino.",
        tokens: 68
      },
      "sincronizacion.md": {
        texto: "# Sincronización\n\nLa app sincroniza las fotos con la nube cada 15 minutos, por lotes de 50 fotos.\n\nSi dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041.\n\nPara resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar.\nEn álbumes de más de 3 000 fotos, conviene dividir el álbum.",
        tokens: 93
      },
      "errores.md": {
        texto: "# Códigos de error\n\nE-1001: el token de acceso venció. Renuévalo con el token de renovación.\n\nE-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización.\n\nE-3002: el archivo pesa más de 25 MB.\n\nE-4004: el álbum no existe o fue borrado.",
        tokens: 79
      },
      "webhooks.md": {
        texto: "# Webhooks\n\nUn webhook avisa a tu servidor cuando pasa algo en FotoNube.\n\nLos eventos disponibles son foto.subida, album.creado y album.compartido.\n\nSi tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos.",
        tokens: 60
      },
      "guia_rapida.md": {
        texto: "# Guía rápida\n\nEsta guía es de la versión 3 de la API. Algunos datos pueden haber cambiado.\n\nPide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas.\n\nSube tu primera foto con POST /v2/fotos.",
        tokens: 59
      },
      "versiones.md": {
        texto: "# Notas de versión\n\nVersión 4.2 (octubre de 2026): la sincronización usa lotes de 50 fotos y muestra el progreso de cada lote.\n\nVersión 4.2.1 (noviembre de 2026): corrige el cierre de la app al subir fotos desde la galería.\n\nVersión 4.3 (noviembre de 2026): agrega el evento album.compartido a los webhooks.",
        tokens: 95
      }
    },
    fragmentos: 28,
    preguntas: [
      {
        id: "R-01",
        pregunta: "¿Cuántas fotos por minuto puede subir una app con la API de FotoNube?",
        documento: "limites.md",
        respuesta: "60 fotos por minuto",
        datos: [
          "60"
        ],
        tipo: "recuperacion"
      },
      {
        id: "R-02",
        pregunta: "¿Qué significa el error E-2041?",
        documento: "errores.md",
        respuesta: "un conflicto de versión del álbum durante la sincronización",
        datos: [
          "conflicto"
        ],
        tipo: "recuperacion"
      },
      {
        id: "R-03",
        pregunta: "¿Cuánto puede pesar como máximo una foto?",
        documento: "subir_fotos.md",
        respuesta: "25 MB",
        datos: [
          "25"
        ],
        tipo: "recuperacion"
      },
      {
        id: "R-04",
        pregunta: "¿La API de FotoNube permite editar videos?",
        documento: null,
        respuesta: "no está en la documentación: el agente se abstiene",
        datos: [],
        tipo: "abstencion"
      },
      {
        id: "R-05",
        pregunta: "¿Cuánto dura un token de acceso de la API?",
        documento: "autenticacion.md",
        respuesta: "60 minutos; la guía rápida, de la versión 3, dice 24 horas",
        datos: [
          "60"
        ],
        choque: "guia_rapida.md",
        tipo: "choque"
      }
    ],
    busquedas: [
      {
        id: "R-01",
        pregunta: "¿Cuántas fotos por minuto puede subir una app con la API de FotoNube?",
        documento: "limites.md",
        k1: [
          {
            id: "limites.md#1",
            documento: "limites.md",
            puntaje: 8.331,
            texto: "Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429."
          }
        ],
        tokens_k1: 31,
        k3: [
          {
            id: "limites.md#1",
            documento: "limites.md",
            puntaje: 8.331,
            texto: "Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429."
          },
          {
            id: "versiones.md#2",
            documento: "versiones.md",
            puntaje: 4.507,
            texto: "Versión 4.2.1 (noviembre de 2026): corrige el cierre de la app al subir fotos desde la galería."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          }
        ],
        tokens_k3: 95,
        k5: [
          {
            id: "limites.md#1",
            documento: "limites.md",
            puntaje: 8.331,
            texto: "Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429."
          },
          {
            id: "versiones.md#2",
            documento: "versiones.md",
            puntaje: 4.507,
            texto: "Versión 4.2.1 (noviembre de 2026): corrige el cierre de la app al subir fotos desde la galería."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          },
          {
            id: "sincronizacion.md#1",
            documento: "sincronizacion.md",
            puntaje: 3.272,
            texto: "La app sincroniza las fotos con la nube cada 15 minutos, por lotes de 50 fotos."
          },
          {
            id: "subir_fotos.md#1",
            documento: "subir_fotos.md",
            puntaje: 3.232,
            texto: "Para subir una foto, usa POST /v2/fotos con el archivo y el id del álbum."
          }
        ],
        tokens_k5: 150,
        esperado_en_k3: true
      },
      {
        id: "R-02",
        pregunta: "¿Qué significa el error E-2041?",
        documento: "errores.md",
        k1: [
          {
            id: "sincronizacion.md#2",
            documento: "sincronizacion.md",
            puntaje: 3.919,
            texto: "Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041."
          }
        ],
        tokens_k1: 32,
        k3: [
          {
            id: "sincronizacion.md#2",
            documento: "sincronizacion.md",
            puntaje: 3.919,
            texto: "Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041."
          },
          {
            id: "sincronizacion.md#3",
            documento: "sincronizacion.md",
            puntaje: 3.074,
            texto: "Para resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar. En álbumes de más de 3 000 fotos, conviene dividir el álbum."
          },
          {
            id: "errores.md#2",
            documento: "errores.md",
            puntaje: 2.183,
            texto: "E-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización."
          }
        ],
        tokens_k3: 105,
        k5: [
          {
            id: "sincronizacion.md#2",
            documento: "sincronizacion.md",
            puntaje: 3.919,
            texto: "Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041."
          },
          {
            id: "sincronizacion.md#3",
            documento: "sincronizacion.md",
            puntaje: 3.074,
            texto: "Para resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar. En álbumes de más de 3 000 fotos, conviene dividir el álbum."
          },
          {
            id: "errores.md#2",
            documento: "errores.md",
            puntaje: 2.183,
            texto: "E-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización."
          },
          {
            id: "subir_fotos.md#3",
            documento: "subir_fotos.md",
            puntaje: 2.021,
            texto: "Si el archivo pesa más de 25 MB, la API responde con el error E-3002."
          },
          {
            id: "autenticacion.md#2",
            documento: "autenticacion.md",
            puntaje: 1.836,
            texto: "Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001."
          }
        ],
        tokens_k5: 161,
        esperado_en_k3: true
      },
      {
        id: "R-03",
        pregunta: "¿Cuánto puede pesar como máximo una foto?",
        documento: "subir_fotos.md",
        k1: [
          {
            id: "subir_fotos.md#2",
            documento: "subir_fotos.md",
            puntaje: 6.538,
            texto: "Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC."
          }
        ],
        tokens_k1: 28,
        k3: [
          {
            id: "subir_fotos.md#2",
            documento: "subir_fotos.md",
            puntaje: 6.538,
            texto: "Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC."
          },
          {
            id: "guia_rapida.md#3",
            documento: "guia_rapida.md",
            puntaje: 2.248,
            texto: "Sube tu primera foto con POST /v2/fotos."
          },
          {
            id: "webhooks.md#2",
            documento: "webhooks.md",
            puntaje: 2.021,
            texto: "Los eventos disponibles son foto.subida, album.creado y album.compartido."
          }
        ],
        tokens_k3: 71,
        k5: [
          {
            id: "subir_fotos.md#2",
            documento: "subir_fotos.md",
            puntaje: 6.538,
            texto: "Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC."
          },
          {
            id: "guia_rapida.md#3",
            documento: "guia_rapida.md",
            puntaje: 2.248,
            texto: "Sube tu primera foto con POST /v2/fotos."
          },
          {
            id: "webhooks.md#2",
            documento: "webhooks.md",
            puntaje: 2.021,
            texto: "Los eventos disponibles son foto.subida, album.creado y album.compartido."
          },
          {
            id: "subir_fotos.md#1",
            documento: "subir_fotos.md",
            puntaje: 1.924,
            texto: "Para subir una foto, usa POST /v2/fotos con el archivo y el id del álbum."
          },
          {
            id: "limites.md#1",
            documento: "limites.md",
            puntaje: 1.832,
            texto: "Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429."
          }
        ],
        tokens_k5: 129,
        esperado_en_k3: true
      },
      {
        id: "R-04",
        pregunta: "¿La API de FotoNube permite editar videos?",
        documento: null,
        k1: [
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          }
        ],
        tokens_k1: 28,
        k3: [
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          },
          {
            id: "webhooks.md#1",
            documento: "webhooks.md",
            puntaje: 2.702,
            texto: "Un webhook avisa a tu servidor cuando pasa algo en FotoNube."
          },
          {
            id: "webhooks.md#3",
            documento: "webhooks.md",
            puntaje: 2.083,
            texto: "Si tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos."
          }
        ],
        tokens_k3: 77,
        k5: [
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          },
          {
            id: "webhooks.md#1",
            documento: "webhooks.md",
            puntaje: 2.702,
            texto: "Un webhook avisa a tu servidor cuando pasa algo en FotoNube."
          },
          {
            id: "webhooks.md#3",
            documento: "webhooks.md",
            puntaje: 2.083,
            texto: "Si tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos."
          },
          {
            id: "subir_fotos.md#3",
            documento: "subir_fotos.md",
            puntaje: 1.803,
            texto: "Si el archivo pesa más de 25 MB, la API responde con el error E-3002."
          },
          {
            id: "guia_rapida.md#1",
            documento: "guia_rapida.md",
            puntaje: 1.803,
            texto: "Esta guía es de la versión 3 de la API. Algunos datos pueden haber cambiado."
          }
        ],
        tokens_k5: 130,
        esperado_en_k3: null
      },
      {
        id: "R-05",
        pregunta: "¿Cuánto dura un token de acceso de la API?",
        documento: "autenticacion.md",
        k1: [
          {
            id: "autenticacion.md#2",
            documento: "autenticacion.md",
            puntaje: 7.195,
            texto: "Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001."
          }
        ],
        tokens_k1: 29,
        k3: [
          {
            id: "autenticacion.md#2",
            documento: "autenticacion.md",
            puntaje: 7.195,
            texto: "Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001."
          },
          {
            id: "guia_rapida.md#2",
            documento: "guia_rapida.md",
            puntaje: 6.994,
            texto: "Pide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 4.888,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          }
        ],
        tokens_k3: 88,
        k5: [
          {
            id: "autenticacion.md#2",
            documento: "autenticacion.md",
            puntaje: 7.195,
            texto: "Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001."
          },
          {
            id: "guia_rapida.md#2",
            documento: "guia_rapida.md",
            puntaje: 6.994,
            texto: "Pide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 4.888,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          },
          {
            id: "errores.md#1",
            documento: "errores.md",
            puntaje: 4.735,
            texto: "E-1001: el token de acceso venció. Renuévalo con el token de renovación."
          },
          {
            id: "autenticacion.md#3",
            documento: "autenticacion.md",
            puntaje: 3.488,
            texto: "Para renovarlo sin pedir otra vez la contraseña, usa el token de renovación con POST /v2/auth/renovar. El token de renovación dura 30 días."
          }
        ],
        tokens_k5: 155,
        esperado_en_k3: true
      }
    ],
    costo: {
      tokens_documentacion: 673,
      promedio_por_documento: 74.8,
      promedio_k3: 87.2,
      salida_supuesta: 80,
      filas: [
        {
          documentos: 9,
          real: true,
          tokens_contexto_largo: 759,
          tokens_rag: 173,
          usd_por_mil_llamadas_largo: 0.1159,
          usd_por_mil_llamadas_rag: 0.0573
        },
        {
          documentos: 300,
          real: false,
          tokens_contexto_largo: 22519,
          tokens_rag: 173,
          usd_por_mil_llamadas_largo: 2.2919,
          usd_por_mil_llamadas_rag: 0.0573
        },
        {
          documentos: 3e3,
          real: false,
          tokens_contexto_largo: 224419,
          tokens_rag: 173,
          usd_por_mil_llamadas_largo: 112.4095,
          usd_por_mil_llamadas_rag: 0.0573
        }
      ]
    },
    memoria: {
      espacio: [
        "fotonube",
        "equipo_soporte"
      ],
      conversacion_1: "Para que lo tengas en cuenta: nuestro equipo de soporte trabaja con la versión 4.2 de la app.",
      conversacion_2: "¿Qué cambió en la versión de la app que usa nuestro equipo?"
    },
    busquedas_del_agente: [
      {
        id: "R-01",
        consulta: "límite de fotos por minuto subida API FotoNube",
        k3: [
          {
            id: "limites.md#1",
            documento: "limites.md",
            puntaje: 7.009,
            texto: "Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429."
          },
          {
            id: "limites.md#2",
            documento: "limites.md",
            puntaje: 3.76,
            texto: "También hay un límite de 1 000 fotos por hora para cada app."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          }
        ]
      },
      {
        id: "R-02",
        consulta: "error E-2041",
        k3: [
          {
            id: "sincronizacion.md#2",
            documento: "sincronizacion.md",
            puntaje: 3.919,
            texto: "Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041."
          },
          {
            id: "sincronizacion.md#3",
            documento: "sincronizacion.md",
            puntaje: 3.074,
            texto: "Para resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar. En álbumes de más de 3 000 fotos, conviene dividir el álbum."
          },
          {
            id: "errores.md#2",
            documento: "errores.md",
            puntaje: 2.183,
            texto: "E-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización."
          }
        ]
      },
      {
        id: "R-03",
        consulta: "tamaño máximo de una foto",
        k3: [
          {
            id: "subir_fotos.md#2",
            documento: "subir_fotos.md",
            puntaje: 3.748,
            texto: "Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC."
          },
          {
            id: "guia_rapida.md#3",
            documento: "guia_rapida.md",
            puntaje: 2.248,
            texto: "Sube tu primera foto con POST /v2/fotos."
          },
          {
            id: "webhooks.md#2",
            documento: "webhooks.md",
            puntaje: 2.021,
            texto: "Los eventos disponibles son foto.subida, album.creado y album.compartido."
          }
        ]
      },
      {
        id: "R-04",
        consulta: "API FotoNube editar videos",
        k3: [
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 3.558,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          },
          {
            id: "webhooks.md#1",
            documento: "webhooks.md",
            puntaje: 2.702,
            texto: "Un webhook avisa a tu servidor cuando pasa algo en FotoNube."
          },
          {
            id: "webhooks.md#3",
            documento: "webhooks.md",
            puntaje: 2.083,
            texto: "Si tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos."
          }
        ]
      },
      {
        id: "R-05",
        consulta: "duración token de acceso API",
        k3: [
          {
            id: "autenticacion.md#2",
            documento: "autenticacion.md",
            puntaje: 5.112,
            texto: "Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001."
          },
          {
            id: "guia_rapida.md#2",
            documento: "guia_rapida.md",
            puntaje: 5.085,
            texto: "Pide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas."
          },
          {
            id: "autenticacion.md#1",
            documento: "autenticacion.md",
            puntaje: 4.888,
            texto: "La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
          }
        ]
      }
    ]
  };

  // ../ejemplos/datos/conocimiento_reales_s6.json
  var conocimiento_reales_s6_default = {
    modelo: "claude-haiku-5-5",
    fecha: "2026-12-02",
    modo: "en vivo",
    parametros: {
      max_tokens: 512,
      timeout: 60,
      max_retries: 2,
      thinking: {
        type: "disabled"
      }
    },
    respuestas: [
      {
        id: "R-01",
        pregunta: "¿Cuántas fotos por minuto puede subir una app con la API de FotoNube?",
        documento: "limites.md",
        respuesta: "Una app puede subir como máximo 60 fotos por minuto con la API de FotoNube; si se supera ese límite, la API responde con el código 429 [limites.md]. Además, existe un tope de 1 000 fotos por hora por app [limites.md].",
        datos: [
          "60"
        ],
        tipo: "recuperacion",
        consultas: [
          "límite de fotos por minuto subida API FotoNube"
        ],
        fragmentos: [
          "[limites.md] Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429.\n[limites.md] También hay un límite de 1 000 fotos por hora para cada app.\n[autenticacion.md] La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
        ],
        recuperados: [
          "autenticacion.md",
          "limites.md"
        ],
        evaluacion: {
          citados: [
            "limites.md"
          ],
          recupera: true,
          dato: true,
          cita: true
        },
        llamadas: [
          {
            entrada: 588,
            salida: 70
          },
          {
            entrada: 792,
            salida: 87
          }
        ],
        latencia_s: 1.82,
        costo_usd: 217e-6
      },
      {
        id: "R-02",
        pregunta: "¿Qué significa el error E-2041?",
        documento: "errores.md",
        respuesta: "El error E-2041 indica un conflicto de versión del álbum durante la sincronización, que suele darse cuando dos teléfonos modifican el mismo álbum a la vez [errores.md][sincronizacion.md]. Para resolverlo, abre el álbum en un solo teléfono y vuelve a sincronizar; si el álbum tiene más de 3 000 fotos, conviene dividirlo [sincronizacion.md].",
        datos: [
          "conflicto"
        ],
        tipo: "recuperacion",
        consultas: [
          "error E-2041"
        ],
        fragmentos: [
          "[sincronizacion.md] Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041.\n[sincronizacion.md] Para resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar. En álbumes de más de 3 000 fotos, conviene dividir el álbum.\n[errores.md] E-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización."
        ],
        recuperados: [
          "errores.md",
          "sincronizacion.md"
        ],
        evaluacion: {
          citados: [
            "errores.md",
            "sincronizacion.md"
          ],
          recupera: true,
          dato: true,
          cita: true
        },
        llamadas: [
          {
            entrada: 572,
            salida: 57
          },
          {
            entrada: 805,
            salida: 147
          }
        ],
        latencia_s: 1.85,
        costo_usd: 24e-5
      },
      {
        id: "R-03",
        pregunta: "¿Cuánto puede pesar como máximo una foto?",
        documento: "subir_fotos.md",
        respuesta: "Una foto puede pesar como máximo 25 MB [subir_fotos.md]. Los formatos aceptados son JPG, PNG y HEIC [subir_fotos.md].",
        datos: [
          "25"
        ],
        tipo: "recuperacion",
        consultas: [
          "tamaño máximo de una foto"
        ],
        fragmentos: [
          "[subir_fotos.md] Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC.\n[guia_rapida.md] Sube tu primera foto con POST /v2/fotos.\n[webhooks.md] Los eventos disponibles son foto.subida, album.creado y album.compartido."
        ],
        recuperados: [
          "guia_rapida.md",
          "subir_fotos.md",
          "webhooks.md"
        ],
        evaluacion: {
          citados: [
            "subir_fotos.md"
          ],
          recupera: true,
          dato: true,
          cita: true
        },
        llamadas: [
          {
            entrada: 578,
            salida: 63
          },
          {
            entrada: 766,
            salida: 63
          }
        ],
        latencia_s: 1.55,
        costo_usd: 197e-6
      },
      {
        id: "R-04",
        pregunta: "¿La API de FotoNube permite editar videos?",
        documento: null,
        respuesta: "No encontré en la documentación nada sobre editar videos en la API de FotoNube, así que no sé si está soportado. Los fragmentos que encontré solo tratan sobre autenticación con tokens [autenticacion.md] y sobre webhooks [webhooks.md].",
        datos: [],
        tipo: "abstencion",
        consultas: [
          "API FotoNube editar videos"
        ],
        fragmentos: [
          "[autenticacion.md] La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization.\n[webhooks.md] Un webhook avisa a tu servidor cuando pasa algo en FotoNube.\n[webhooks.md] Si tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos."
        ],
        recuperados: [
          "autenticacion.md",
          "webhooks.md"
        ],
        evaluacion: {
          citados: [
            "autenticacion.md",
            "webhooks.md"
          ],
          recupera: null,
          dato: null,
          cita: null,
          abstiene: true
        },
        llamadas: [
          {
            entrada: 575,
            salida: 62
          },
          {
            entrada: 780,
            salida: 93
          }
        ],
        latencia_s: 2.85,
        costo_usd: 213e-6
      },
      {
        id: "R-05",
        pregunta: "¿Cuánto dura un token de acceso de la API?",
        documento: "autenticacion.md",
        respuesta: "Según la documentación hay una contradicción: [autenticacion.md] indica que un token de acceso dura 60 minutos, mientras que [guia_rapida.md] dice que dura 24 horas. No puedo confirmar cuál es el valor correcto, así que conviene verificarlo con el equipo de FotoNube antes de implementar la renovación del token.",
        datos: [
          "60"
        ],
        choque: "guia_rapida.md",
        tipo: "choque",
        consultas: [
          "duración token de acceso API"
        ],
        fragmentos: [
          "[autenticacion.md] Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001.\n[guia_rapida.md] Pide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas.\n[autenticacion.md] La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization."
        ],
        recuperados: [
          "autenticacion.md",
          "guia_rapida.md"
        ],
        evaluacion: {
          citados: [
            "autenticacion.md",
            "guia_rapida.md"
          ],
          recupera: true,
          dato: true,
          cita: true,
          senala_choque: true
        },
        llamadas: [
          {
            entrada: 577,
            salida: 60
          },
          {
            entrada: 783,
            salida: 121
          }
        ],
        latencia_s: 1.88,
        costo_usd: 227e-6
      }
    ],
    memoria: {
      conversaciones: [
        {
          thread_id: "conversacion-1",
          usuario: "Para que lo tengas en cuenta: nuestro equipo de soporte trabaja con la versión 4.2 de la app.",
          pasos: [
            {
              herramienta: "guardar_en_memoria",
              argumentos: {
                clave: "version_app_equipo_soporte",
                valor: "El equipo de soporte trabaja con la versión 4.2 de la app FotoNube."
              },
              resultado: "Guardado en la memoria: version_app_equipo_soporte = El equipo de soporte trabaja con la versión 4.2 de la app FotoNube.."
            }
          ],
          respuesta: "Anotado: a partir de ahora tendré en cuenta que el equipo de soporte trabaja con la versión 4.2 de FotoNube.",
          mensajes_en_el_hilo: 4,
          store: [
            {
              espacio: [
                "fotonube",
                "equipo_soporte"
              ],
              clave: "version_app_equipo_soporte",
              valor: {
                valor: "El equipo de soporte trabaja con la versión 4.2 de la app FotoNube."
              }
            }
          ],
          llamadas: [
            {
              entrada: 818,
              salida: 145
            },
            {
              entrada: 1020,
              salida: 51
            }
          ]
        },
        {
          thread_id: "conversacion-2",
          usuario: "¿Qué cambió en la versión de la app que usa nuestro equipo?",
          pasos: [
            {
              herramienta: "leer_memoria",
              argumentos: {},
              resultado: "version_app_equipo_soporte: El equipo de soporte trabaja con la versión 4.2 de la app FotoNube."
            },
            {
              herramienta: "buscar_documentos",
              argumentos: {
                consulta: "cambios en la versión 4.2 de FotoNube"
              },
              resultado: "[versiones.md] Versión 4.2.1 (noviembre de 2026): corrige el cierre de la app al subir fotos desde la galería.\n[versiones.md] Versión 4.2 (octubre de 2026): la sincronización usa lotes de 50 fotos y muestra el progreso de cada lote.\n[versiones.md] Versión 4.3 (noviembre de 2026): agrega el evento album.compartido a los webhooks."
            }
          ],
          respuesta: "En la versión 4.2 (octubre de 2026), la sincronización pasó a usar lotes de 50 fotos y muestra el progreso de cada lote [versiones.md]. También existe la 4.2.1, que corrige el cierre de la app al subir fotos desde la galería [versiones.md], por lo que conviene confirmar si su equipo ya la tiene instalada.",
          mensajes_en_el_hilo: 6,
          store: [
            {
              espacio: [
                "fotonube",
                "equipo_soporte"
              ],
              clave: "version_app_equipo_soporte",
              valor: {
                valor: "El equipo de soporte trabaja con la versión 4.2 de la app FotoNube."
              }
            }
          ],
          llamadas: [
            {
              entrada: 802,
              salida: 55
            },
            {
              entrada: 904,
              salida: 122
            },
            {
              entrada: 1180,
              salida: 128
            }
          ]
        }
      ],
      costo_usd: 723e-6
    },
    conteo_anthropic_costo: {
      toda_la_documentacion: 1288,
      k3_fragmentos: 335
    },
    costo_total_usd: 1817e-6
  };

  // src/datos.jsx
  var CAPAS = [
    { id: "instrucciones", nombre: "Instrucciones", c: "var(--t2)" },
    { id: "memoria", nombre: "Memoria", c: "var(--t3)" },
    { id: "resumen", nombre: "Resumen", c: "var(--t6)" },
    { id: "conversacion", nombre: "Conversación", c: "var(--t1)" },
    { id: "resultados", nombre: "Resultados de herramientas", c: "var(--t4)" }
  ];
  var capa = (id) => CAPAS.find((x) => x.id === id);
  var PRECIOS = contexto_s6_default.precios;
  var UMBRAL = PRECIOS.umbral;
  var VENTANA_HAIKU = 1e6;
  function costo(entrada, salida = 0) {
    const larga = entrada > UMBRAL;
    const pe = larga ? PRECIOS.entrada_larga : PRECIOS.entrada;
    const ps = larga ? PRECIOS.salida_larga : PRECIOS.salida;
    return (entrada * pe + salida * ps) / 1e6;
  }
  function usd(n, dec) {
    if (dec == null) dec = n >= 0.1 ? 3 : n >= 0.01 ? 4 : n >= 1e-3 ? 4 : 5;
    return `USD ${n.toFixed(dec)}`;
  }
  var FECHA_REAL = contexto_reales_s6_default.fecha;
  var marcaReal = () => `Real · Claude Haiku 5.5 · ${FECHA_REAL}`;
  var PASOS = contexto_s6_default.pasos;
  var RESPUESTAS = contexto_reales_s6_default.respuestas;
  var DATOS_CLAVE = contexto_s6_default.datos_clave;
  var BUSQUEDAS = conocimiento_s6_default.busquedas;
  var RESPUESTAS_RAG = conocimiento_reales_s6_default.respuestas;
  var MEMORIA = conocimiento_reales_s6_default.memoria;
  var CUENTA = conocimiento_s6_default.costo;
  var CIFRAS = {
    // Liu et al. (2024): 20 documentos. Posiciones 1, 5, 10, 15 y 20 de la Tabla 6 (arXiv v3);
    // closed-book de la Tabla 1 (TACL). Exactitud en %.
    liu: {
      posiciones: [1, 5, 10, 15, 20],
      modelos: [
        { nombre: "GPT-3.5-Turbo", valores: [75.8, 57.2, 53.8, 55.4, 63.2], sinDocumentos: 56.1, c: "var(--t1)" },
        { nombre: "Claude-1.3", valores: [59.9, 55.9, 56.8, 57.2, 60.1], sinDocumentos: 48.3, c: "var(--t3)" }
      ]
    },
    // Li et al. (2024), Tabla 1 y Fig. 1: promedio de 9 conjuntos. Tokens frente al contexto largo (= 100 %).
    li: [
      { modelo: "Gemini-1.5-Pro", largo: 49.7, rag: 37.33, autoruta: 46.41, tokensAutoruta: 38 },
      { modelo: "GPT-4O", largo: 48.67, rag: 32.6, autoruta: 48.89, tokensAutoruta: 61 },
      { modelo: "GPT-3.5-Turbo", largo: 32.07, rag: 30.33, autoruta: 35.32, tokensAutoruta: 39 }
    ],
    tokensRag: 17
  };

  // src/contexto.jsx
  var { useState: useState2 } = React;
  function BarraApilada({ x, w, base, escala, paso, visible, quieto, orden = ["instrucciones", "memoria", "resumen", "conversacion", "resultados"] }) {
    let y = base;
    const partes = [];
    orden.forEach((id) => {
      const v = paso[id] || 0;
      if (!v) return;
      const h = Math.max(v * escala, 0);
      y -= h;
      partes.push(/* @__PURE__ */ React.createElement("rect", { key: id, x, y, width: w, height: Math.max(h, 0.6), fill: capa(id).c, opacity: 0.88 }));
    });
    return /* @__PURE__ */ React.createElement("g", { style: { opacity: visible ? 1 : 0, transition: quieto ? "none" : "opacity .5s ease" } }, partes);
  }
  function Leyenda({ ids, x = 0, y = 0, px = 16 }) {
    let cx = x;
    return /* @__PURE__ */ React.createElement("g", null, ids.map((id) => {
      const c = capa(id);
      const g = /* @__PURE__ */ React.createElement("g", { key: id, transform: `translate(${cx}, ${y})` }, /* @__PURE__ */ React.createElement("rect", { width: 16, height: 16, rx: 4, fill: c.c }), /* @__PURE__ */ React.createElement("text", { x: 24, y: 8, dominantBaseline: "central", fontSize: px, className: "t-suave" }, c.nombre));
      cx += 24 + c.nombre.length * px * 0.56 + 26;
      return g;
    }));
  }
  var CORTES = [0, 4, 12, 14, 15, 17];
  var PIE_VENTANA = [
    "La conversación de soporte del ticket T-4127, paso por paso. Cada barra es una llamada al modelo.",
    "Pasos 1 a 4: las instrucciones, la memoria, el pedido y la primera búsqueda en los registros.",
    "Pasos 5 a 12: la conversación crece poco. Los resultados de la herramienta pesan mucho más.",
    "Pasos 13 y 14: otra búsqueda. El contexto pasa de 20 000 tokens.",
    "Paso 15: la búsqueda amplia trae 3 000 líneas. El contexto salta y pasa de 100 000 tokens: toda la llamada cuesta cinco veces más.",
    "Pasos 16 y 17: cada llamada vuelve a enviar todo. La ventana de 1 millón no se llenó, pero el costo ya subió."
  ];
  function VentanaSeLlena({ paso = 0, final, quieto }) {
    useFuentes();
    const p = final ? CORTES.length - 1 : paso;
    const n = CORTES[p];
    const pasos = PASOS.sin_control;
    const X0 = 92;
    const X1 = 860;
    const Y0 = 360;
    const YTOP = 40;
    const MAX = 14e4;
    const escala = (Y0 - YTOP) / MAX;
    const banda = (X1 - X0) / pasos.length;
    const w = banda * 0.64;
    const actual = n > 0 ? pasos[n - 1] : null;
    const tokensActual = actual ? actual.total : 0;
    const costoActual = actual ? costo(actual.total, 60) : 0;
    const larga = tokensActual > UMBRAL;
    const real = RESPUESTAS.sin_control.tokens_ultima_llamada;
    const lineas = [0, 25e3, 5e4, 75e3, 1e5, 125e3];
    const GX = 960;
    const GW = 64;
    const gAlto = Y0 - YTOP;
    const fraccion = Math.min(1, tokensActual / VENTANA_HAIKU);
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama prog-svg",
        viewBox: "0 0 1160 420",
        role: "img",
        "aria-label": "Barras apiladas de los tokens de cada paso de la conversación de soporte: instrucciones, memoria, conversación y resultados de herramientas. Una línea marca los 100 000 tokens; a la derecha, la ventana de 1 millón."
      },
      /* @__PURE__ */ React.createElement(Leyenda, { ids: ["instrucciones", "memoria", "conversacion", "resultados"], x: X0, y: 6 }),
      lineas.map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement("line", { x1: X0, x2: X1, y1: Y0 - v * escala, y2: Y0 - v * escala, className: "guia", style: { opacity: v === 0 ? 0.9 : 0.45 } }), /* @__PURE__ */ React.createElement("text", { x: X0 - 10, y: Y0 - v * escala, textAnchor: "end", dominantBaseline: "central", fontSize: 14, className: "t-tenue" }, v === 0 ? "0" : `${miles(v / 1e3)} mil`))),
      /* @__PURE__ */ React.createElement(
        "line",
        {
          x1: X0,
          x2: X1,
          y1: Y0 - UMBRAL * escala,
          y2: Y0 - UMBRAL * escala,
          stroke: "var(--aviso)",
          strokeWidth: larga ? 3.5 : 2,
          strokeDasharray: "9 6",
          style: { transition: quieto ? "none" : "stroke-width .4s ease" }
        }
      ),
      /* @__PURE__ */ React.createElement("text", { x: X0 + 10, y: Y0 - UMBRAL * escala - 14, dominantBaseline: "central", fontSize: 15, fontWeight: 700, fill: "var(--aviso)" }, "100 000 tokens: por encima, toda la llamada paga la tarifa larga (×5)"),
      pasos.map((ps, i) => /* @__PURE__ */ React.createElement("g", { key: i }, /* @__PURE__ */ React.createElement(BarraApilada, { x: X0 + i * banda + (banda - w) / 2, w, base: Y0, escala, paso: ps, visible: i < n, quieto }), /* @__PURE__ */ React.createElement("text", { x: X0 + i * banda + banda / 2, y: Y0 + 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 13, className: "t-tenue" }, i + 1))),
      /* @__PURE__ */ React.createElement("text", { x: (X0 + X1) / 2, y: Y0 + 42, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-suave" }, "Paso: cada llamada al modelo"),
      actual ? /* @__PURE__ */ React.createElement(
        "text",
        {
          x: X0 + (n - 0.5) * banda,
          y: Y0 - actual.total * escala - 14,
          textAnchor: "middle",
          dominantBaseline: "central",
          fontSize: 15,
          fontWeight: 700,
          className: "t-acento"
        },
        miles(actual.total)
      ) : null,
      /* @__PURE__ */ React.createElement("rect", { x: GX, y: YTOP, width: GW, height: gAlto, rx: 10, fill: "none", stroke: "var(--acento)", strokeWidth: 2.5 }),
      /* @__PURE__ */ React.createElement(
        "rect",
        {
          x: GX + 4,
          y: Y0 - 4 - fraccion * (gAlto - 8),
          width: GW - 8,
          height: fraccion * (gAlto - 8),
          rx: 6,
          fill: suave("var(--acento)", 60),
          style: { transition: quieto ? "none" : "all .6s ease" }
        }
      ),
      /* @__PURE__ */ React.createElement("text", { x: GX + GW / 2, y: YTOP - 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 14, fontWeight: 700, className: "t-acento" }, "Ventana: 1 millón"),
      /* @__PURE__ */ React.createElement("text", { x: GX + GW + 12, y: Y0 - 4 - fraccion * (gAlto - 8), dominantBaseline: "central", fontSize: 15, fontWeight: 700, className: "t-acento" }, (fraccion * 100).toFixed(1), " %"),
      /* @__PURE__ */ React.createElement("text", { x: GX + GW / 2, y: Y0 + 18, textAnchor: "middle", dominantBaseline: "central", fontSize: 13, className: "t-tenue" }, "Claude Haiku 5.5")
    ), /* @__PURE__ */ React.createElement("div", { className: "vl-contador" }, /* @__PURE__ */ React.createElement("span", null, n > 0 ? /* @__PURE__ */ React.createElement(React.Fragment, null, "Paso ", /* @__PURE__ */ React.createElement("b", null, n), " de ", pasos.length) : "Sin pasos todavía"), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, miles(tokensActual)), " tokens con o200k_base"), /* @__PURE__ */ React.createElement("span", { className: larga ? "texto-alerta" : "" }, "Esta llamada: ", /* @__PURE__ */ React.createElement("b", null, usd(costoActual)), larga ? " · tarifa larga" : "")), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_VENTANA, paso: p }), p >= 5 ? /* @__PURE__ */ React.createElement("span", { className: "marca-real", title: "La última llamada, enviada de verdad" }, "Real: Claude contó ", miles(real.entrada), " tokens · ", usd(RESPUESTAS.sin_control.costo_usd)) : null));
  }
  var PIE_CURVA = [
    "El experimento: 20 documentos de Wikipedia, y solo uno trae la respuesta. Cambia la posición de ese documento.",
    "GPT-3.5-Turbo acierta más cuando el documento está al inicio o al final. En el medio, acierta menos.",
    "La línea punteada es el mismo modelo sin ningún documento. En las posiciones 10 y 15, le fue peor que sin documentos.",
    "Claude-1.3, otro modelo de 2023, muestra una curva más plana, pero con la misma forma."
  ];
  function CurvaU({ paso = 0, final, quieto }) {
    useFuentes();
    const p = final ? 3 : paso;
    const L = CIFRAS.liu;
    const X0 = 110;
    const X1 = 860;
    const Y0 = 340;
    const YT = 40;
    const ymin = 40;
    const ymax = 80;
    const xDe = (pos) => X0 + (pos - 1) / 19 * (X1 - X0);
    const yDe = (v) => Y0 - (v - ymin) / (ymax - ymin) * (Y0 - YT);
    const camino = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${xDe(L.posiciones[i])} ${yDe(v)}`).join(" ");
    const g = L.modelos[0];
    const c = L.modelos[1];
    const trans = quieto ? "none" : "opacity .6s ease";
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama prog-svg",
        viewBox: "0 0 1160 400",
        role: "img",
        "aria-label": "Exactitud según la posición del documento con la respuesta, entre 20 documentos. GPT-3.5-Turbo: 75.8 % en la posición 1, 53.8 % en la 10 y 63.2 % en la 20. Sin documentos: 56.1 %."
      },
      [40, 50, 60, 70, 80].map((v) => /* @__PURE__ */ React.createElement("g", { key: v }, /* @__PURE__ */ React.createElement("line", { x1: X0, x2: X1, y1: yDe(v), y2: yDe(v), className: "guia", style: { opacity: 0.45 } }), /* @__PURE__ */ React.createElement("text", { x: X0 - 12, y: yDe(v), textAnchor: "end", dominantBaseline: "central", fontSize: 15, className: "t-tenue" }, v, " %"))),
      L.posiciones.map((pos) => /* @__PURE__ */ React.createElement("text", { key: pos, x: xDe(pos), y: Y0 + 22, textAnchor: "middle", dominantBaseline: "central", fontSize: 15, className: "t-tenue" }, pos)),
      /* @__PURE__ */ React.createElement("text", { x: (X0 + X1) / 2, y: Y0 + 50, textAnchor: "middle", dominantBaseline: "central", fontSize: 16, className: "t-suave" }, "Posición del documento que trae la respuesta, entre 20"),
      /* @__PURE__ */ React.createElement("g", { style: { opacity: p >= 1 ? 1 : 0, transition: trans } }, /* @__PURE__ */ React.createElement("path", { d: camino(g.valores), fill: "none", stroke: g.c, strokeWidth: 4 }), g.valores.map((v, i) => {
        const abajo = v < g.sinDocumentos;
        return /* @__PURE__ */ React.createElement("g", { key: i }, /* @__PURE__ */ React.createElement("circle", { cx: xDe(L.posiciones[i]), cy: yDe(v), r: 8, fill: g.c }), /* @__PURE__ */ React.createElement(
          "text",
          {
            x: xDe(L.posiciones[i]),
            y: yDe(v) + (abajo ? 24 : -22),
            textAnchor: "middle",
            dominantBaseline: "central",
            fontSize: 16,
            fontWeight: 700,
            fill: g.c
          },
          v
        ));
      }), /* @__PURE__ */ React.createElement("text", { x: X1 + 18, y: yDe(g.valores[4]), dominantBaseline: "central", fontSize: 17, fontWeight: 700, fill: g.c }, g.nombre)),
      /* @__PURE__ */ React.createElement("g", { style: { opacity: p >= 2 ? 1 : 0, transition: trans } }, /* @__PURE__ */ React.createElement("line", { x1: X0, x2: X1, y1: yDe(g.sinDocumentos), y2: yDe(g.sinDocumentos), stroke: g.c, strokeWidth: 2.5, strokeDasharray: "10 7" }), /* @__PURE__ */ React.createElement("text", { x: X1 + 18, y: yDe(g.sinDocumentos) + 2, dominantBaseline: "central", fontSize: 15, className: "t-suave" }, "sin documentos: ", g.sinDocumentos), g.valores.map((v, i) => v < g.sinDocumentos ? /* @__PURE__ */ React.createElement("circle", { key: i, cx: xDe(L.posiciones[i]), cy: yDe(v), r: 16, fill: "none", stroke: "var(--alerta)", strokeWidth: 3 }) : null), /* @__PURE__ */ React.createElement("text", { x: (xDe(10) + xDe(15)) / 2, y: yDe(46.5), textAnchor: "middle", dominantBaseline: "central", fontSize: 16, fontWeight: 700, fill: "var(--alerta)" }, "en el medio, peor que sin documentos")),
      /* @__PURE__ */ React.createElement("g", { style: { opacity: p >= 3 ? 1 : 0, transition: trans } }, /* @__PURE__ */ React.createElement("path", { d: camino(c.valores), fill: "none", stroke: c.c, strokeWidth: 3.5, strokeDasharray: "2 0" }), c.valores.map((v, i) => /* @__PURE__ */ React.createElement("circle", { key: i, cx: xDe(L.posiciones[i]), cy: yDe(v), r: 6.5, fill: c.c })), /* @__PURE__ */ React.createElement("text", { x: X1 + 18, y: yDe(c.valores[4]) - 2, dominantBaseline: "central", fontSize: 17, fontWeight: 700, fill: c.c }, c.nombre))
    ), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_CURVA, paso: p })));
  }
  var FALLAS = [
    {
      nombre: "Envenenamiento",
      def: "Un error entra al contexto, y el agente lo repite en los pasos siguientes.",
      ejemplo: "Un resumen anota mal el ticket: T-4172 en vez de T-4127. Desde ahí, cada respuesta repite el número equivocado.",
      marca: "Ilustrativo"
    },
    {
      nombre: "Distracción",
      def: "El contexto crece tanto que el modelo se apoya en él y deja de lado lo que aprendió.",
      ejemplo: "La búsqueda trae las 3 000 líneas del registro. El agente repite búsquedas viejas en vez de escribir la nota de cierre.",
      marca: "Ilustrativo"
    },
    {
      nombre: "Confusión",
      def: "Información o herramientas que sobran desvían la respuesta.",
      ejemplo: "La memoria del equipo dice «versión 4.2». Sin el inicio de la conversación, el agente la tomó como la versión del ticket, que es la 4.2.1.",
      marca: "Real · al recortar"
    },
    {
      nombre: "Choque",
      def: "Dos partes del contexto se contradicen.",
      ejemplo: "La guía rápida dice que un token de acceso dura 24 horas. La página de autenticación dice 60 minutos.",
      marca: "Ilustrativo"
    }
  ];
  function CuatroFallas({ paso = 0, final }) {
    const p = final ? 4 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "fallas-rejilla" }, FALLAS.map((f, i) => /* @__PURE__ */ React.createElement("div", { key: f.nombre, className: `falla ${p > i ? "volteada" : ""}` }, /* @__PURE__ */ React.createElement("div", { className: "falla-giro" }, /* @__PURE__ */ React.createElement("div", { className: "falla-frente" }, /* @__PURE__ */ React.createElement("span", { className: "n" }, i + 1), /* @__PURE__ */ React.createElement("h3", null, f.nombre), /* @__PURE__ */ React.createElement("p", null, f.def)), /* @__PURE__ */ React.createElement("div", { className: "falla-dorso" }, /* @__PURE__ */ React.createElement("h4", null, f.nombre, " · en FotoNube"), /* @__PURE__ */ React.createElement("p", null, f.ejemplo), /* @__PURE__ */ React.createElement("span", { className: f.marca.startsWith("Real") ? "marca-real" : "marca-ilustrativo" }, f.marca)))))), /* @__PURE__ */ React.createElement("p", { className: "pie-programa", style: { marginTop: 10, fontSize: 15 } }, "Definiciones: LangChain (2025), ", /* @__PURE__ */ React.createElement("em", null, "Context Engineering"), ", que retoma a Breunig (2025), ", /* @__PURE__ */ React.createElement("em", null, "How Long Contexts Fail"), ". FotoNube es ficticia."));
  }
  var FILAS = [
    { id: "sin_control", nombre: "Sin control", detalle: "toda la conversación", pasos: "sin_control" },
    { id: "recortar", nombre: "Recortar", detalle: "los últimos 8 mensajes", pasos: "recortar" },
    { id: "resumir_por_defecto", nombre: "Resumir", detalle: "con los valores por defecto", pasos: "resumir" },
    { id: "resumir_toda_la_conversacion", nombre: "Resumir", detalle: "leyendo toda la conversación", pasos: "resumir" },
    { id: "limitar", nombre: "Limitar", detalle: "20 líneas por búsqueda; borra resultados viejos", pasos: "limitar" }
  ];
  var PIE_CONTROLES = [
    "La misma conversación, con cada control. Al final, el equipo pide la nota de cierre: el ticket, la versión y el error.",
    "Sin control: la nota es correcta, pero la última llamada envía todo. Claude contó más de 167 000 tokens.",
    "Recortar quita lo viejo: se perdieron el ticket y la versión. El resultado enorme, que era reciente, siguió ahí.",
    "Resumir con los valores por defecto: el resumen solo lee los últimos 4 000 tokens. Ahí no había un mensaje del usuario, y no hubo resumen.",
    "Resumir leyendo toda la conversación: el resumen conserva los datos clave. Pero leerla costó lo mismo que no resumir.",
    "Limitar los resultados: la nota es correcta y la llamada cuesta cien veces menos."
  ];
  function Barritas({ serie, max }) {
    const W = 300;
    const H = 54;
    const banda = W / serie.length;
    return /* @__PURE__ */ React.createElement("svg", { className: "ct-barras", viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("line", { x1: 0, x2: W, y1: H - UMBRAL / max * H, y2: H - UMBRAL / max * H, stroke: "var(--aviso)", strokeWidth: 1.2, strokeDasharray: "4 3" }), serie.map((ps, i) => {
      const h = Math.max(1, ps.total / max * H);
      return /* @__PURE__ */ React.createElement("rect", { key: i, x: i * banda + banda * 0.15, y: H - h, width: banda * 0.7, height: h, rx: 1.5, fill: ps.total > UMBRAL ? "var(--aviso)" : "var(--acento)" });
    }));
  }
  function Controles({ paso = 0, final }) {
    const p = final ? FILAS.length : paso;
    const max = 12e4;
    const activa = p > 0 ? FILAS[Math.min(p, FILAS.length) - 1] : null;
    const r = activa ? RESPUESTAS[activa.id] : null;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "ct-tabla", role: "table", "aria-label": "Cada control: tokens por paso, la última llamada real y si la nota conserva los datos clave" }, /* @__PURE__ */ React.createElement("div", { className: "ct-encabezado", role: "row" }, /* @__PURE__ */ React.createElement("span", null, "Control"), /* @__PURE__ */ React.createElement("span", null, "Tokens de cada paso (o200k_base)"), /* @__PURE__ */ React.createElement("span", null, "Última llamada real"), /* @__PURE__ */ React.createElement("span", null, "¿Conserva los datos clave?")), FILAS.map((f, i) => {
      const rr = RESPUESTAS[f.id];
      const ult = rr.tokens_ultima_llamada;
      const varias = rr.llamadas.length > 1;
      return /* @__PURE__ */ React.createElement("div", { key: f.id, role: "row", className: `ct-fila ${ver(p > i)} ${activa && activa.id === f.id ? "ct-activa" : ""}` }, /* @__PURE__ */ React.createElement("div", { className: "ct-nombre" }, /* @__PURE__ */ React.createElement("b", null, f.nombre), /* @__PURE__ */ React.createElement("span", null, f.detalle)), /* @__PURE__ */ React.createElement(Barritas, { serie: PASOS[f.pasos], max }), /* @__PURE__ */ React.createElement("div", { className: "ct-llamada" }, /* @__PURE__ */ React.createElement("b", null, miles(ult.entrada)), " tokens", varias ? /* @__PURE__ */ React.createElement("small", null, " (y el resumen: ", miles(rr.llamadas[0].entrada), ")") : null, /* @__PURE__ */ React.createElement("span", null, usd(rr.costo_usd))), /* @__PURE__ */ React.createElement("div", { className: "ct-datos" }, DATOS_CLAVE.map((d) => /* @__PURE__ */ React.createElement("span", { key: d, className: rr.conserva[d] ? "ok" : "no" }, rr.conserva[d] ? "✓" : "✗", " ", d))));
    })), /* @__PURE__ */ React.createElement("div", { className: `ct-nota ${ver(!!r)}` }, r ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("b", null, "Nota de cierre real · ", activa.nombre.toLowerCase(), " ", activa.detalle, ":"), " ", activa.id === "resumir_por_defecto" ? /* @__PURE__ */ React.createElement(React.Fragment, null, "«", r.nota, "» El resumen que dejó LangChain: «", r.resumen, "»") : /* @__PURE__ */ React.createElement(React.Fragment, null, "«", r.nota.length > 230 ? `${r.nota.slice(0, 227)}…` : r.nota, "»")) : null), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_CONTROLES, paso: p }), /* @__PURE__ */ React.createElement("span", { className: "marca-real" }, marcaReal())));
  }
  function DemoVentana() {
    const [texto, setTexto] = useState2("");
    const tok = window.GPTTokenizer_o200k_base;
    const n = tok && texto ? tok.encode(texto).length : 0;
    const fraccion = n / VENTANA_HAIKU;
    const larga = n > UMBRAL;
    const soltar = (e) => e && e.currentTarget && e.currentTarget.blur();
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo demo-ventana" }, /* @__PURE__ */ React.createElement(
      "textarea",
      {
        value: texto,
        onChange: (e) => setTexto(e.target.value),
        placeholder: "Pega aquí un texto: un correo, un registro o un documento.",
        "aria-label": "Texto para contar sus tokens"
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "dv-cifras" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, miles(n)), /* @__PURE__ */ React.createElement("span", null, "tokens con o200k_base, contados aquí con gpt-tokenizer")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, (fraccion * 100).toFixed(fraccion < 1e-3 && n ? 4 : 2), " %"), /* @__PURE__ */ React.createElement("span", null, "de la ventana de 1 millón de Claude Haiku 5.5")), /* @__PURE__ */ React.createElement("div", { className: larga ? "texto-alerta" : "" }, /* @__PURE__ */ React.createElement("b", null, usd(costo(n, 300))), /* @__PURE__ */ React.createElement("span", null, "una llamada con ese texto y 300 tokens de salida", larga ? ": tarifa larga" : ""))), /* @__PURE__ */ React.createElement("div", { className: "dv-barra", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("div", { style: { width: `${Math.min(100, fraccion * 100)}%` } })), /* @__PURE__ */ React.createElement("div", { className: "dv-controles" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: (e) => {
      setTexto("");
      soltar(e);
    } }, "Borrar"), /* @__PURE__ */ React.createElement("span", { className: "chico texto-suave" }, "Claude cuenta con su propio tokenizer: en la conversación de soporte, 1.43 veces más que o200k_base.")));
  }

  // src/conocimiento.jsx
  var ESTRATEGIAS = [
    { id: "escribir", nombre: "Escribir", texto: "Guardar fuera de la ventana: notas o memoria." },
    { id: "seleccionar", nombre: "Seleccionar", texto: "Traer solo lo relevante: documentos o recuerdos." },
    { id: "comprimir", nombre: "Comprimir", texto: "Recortar, resumir y limitar, como en el bloque 6.1." },
    { id: "aislar", nombre: "Aislar", texto: "Repartir el contexto entre subagentes." }
  ];
  var PIE_ESTRATEGIAS = [
    "El mapa de la sesión: la ventana de un paso y sus capas. Cuatro estrategias deciden qué entra.",
    "Escribir: el agente guarda un dato fuera de la ventana, por ejemplo la versión que usa el equipo.",
    "Seleccionar: el agente trae solo lo que el paso necesita, por ejemplo tres fragmentos de la documentación.",
    "Comprimir: recortar, resumir y limitar. Lo practicaste en el Laboratorio 6A.",
    "Aislar: cada subagente trabaja con su propia ventana y devuelve un resumen corto."
  ];
  function CuatroEstrategias({ paso = 0, final }) {
    useFuentes();
    const idP = useIdSvg("punta-estrategias");
    const p = final ? 4 : paso;
    const activa = (k) => final || p === k + 1;
    const vista = (k) => final || p >= k + 1;
    const ventanaN = nodo(565, 190, 470, 352);
    const notas = nodo(1030, 92, 220, 78);
    const docs = nodo(1030, 290, 220, 78);
    const sub1 = nodo(118, 254, 160, 56);
    const sub2 = nodo(118, 330, 160, 56);
    const clase = (k) => activa(k) ? "acento nodo-encendido" : vista(k) ? "acento" : "nodo-apagado";
    const flecha = (k) => activa(k) ? "flecha-encendida" : "";
    const op = (k) => ({ opacity: vista(k) ? 1 : 0.18, transition: "opacity .5s ease" });
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        className: "diagrama prog-svg",
        viewBox: "0 0 1160 380",
        role: "img",
        "aria-label": "La ventana de un paso con cuatro estrategias: escribir notas fuera, seleccionar documentos, comprimir la conversación y aislar en subagentes"
      },
      /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement(Punta, { id: idP })),
      /* @__PURE__ */ React.createElement(
        Ventana,
        {
          encendidos: final ? [] : p === 2 ? ["documentos", "memoria"] : p === 3 ? ["conversacion", "resultados"] : [],
          conControles: false,
          conModelo: false,
          idPunta: idP
        }
      ),
      /* @__PURE__ */ React.createElement("g", { style: op(0) }, /* @__PURE__ */ React.createElement(Flecha, { de: ventanaN, a: notas, idPunta: idP, clase: flecha(0), rotulo: "escribir" }), /* @__PURE__ */ React.createElement(Nodo, { n: notas, titulo: "Notas y memoria", sub: "fuera de la ventana", px: 20, pxSub: 14, clase: clase(0) })),
      /* @__PURE__ */ React.createElement("g", { style: op(1) }, /* @__PURE__ */ React.createElement(Flecha, { de: docs, a: { x: 800, y: 264, w: 0, h: 0 }, idPunta: idP, clase: flecha(1), rotulo: "seleccionar" }), /* @__PURE__ */ React.createElement(Nodo, { n: docs, titulo: "Documentos", sub: "y recuerdos guardados", px: 20, pxSub: 14, clase: clase(1) })),
      /* @__PURE__ */ React.createElement("g", { style: op(2) }, /* @__PURE__ */ React.createElement(Flecha, { de: nodo(118, 130, 180, 52, "pildora"), a: { x: 350, y: 148, w: 0, h: 0 }, idPunta: idP, clase: flecha(2) }), /* @__PURE__ */ React.createElement(Nodo, { n: nodo(118, 130, 180, 52, "pildora"), titulo: "Comprimir", px: 20, clase: clase(2) }), /* @__PURE__ */ React.createElement("text", { x: 118, y: 176, textAnchor: "middle", dominantBaseline: "central", fontSize: 14, className: "t-suave" }, "recortar · resumir · limitar")),
      /* @__PURE__ */ React.createElement("g", { style: op(3) }, /* @__PURE__ */ React.createElement(Flecha, { de: sub1, a: { x: 330, y: 254, w: 0, h: 0 }, idPunta: idP, clase: flecha(3), rotulo: "resumen" }), /* @__PURE__ */ React.createElement(Flecha, { de: sub2, a: { x: 330, y: 330, w: 0, h: 0 }, idPunta: idP, clase: flecha(3), rotulo: "resumen" }), /* @__PURE__ */ React.createElement(Nodo, { n: sub1, titulo: "Subagente 1", px: 18, clase: clase(3) }), /* @__PURE__ */ React.createElement(Nodo, { n: sub2, titulo: "Subagente 2", px: 18, clase: clase(3) }))
    ), /* @__PURE__ */ React.createElement("div", { className: "estrategias-fila" }, ESTRATEGIAS.map((e, k) => /* @__PURE__ */ React.createElement("div", { key: e.id, className: `tarjeta ${activa(k) ? "acento" : ""} ${ver(vista(k))}` }, /* @__PURE__ */ React.createElement("h3", null, e.nombre), /* @__PURE__ */ React.createElement("p", { className: "chico" }, e.texto)))), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_ESTRATEGIAS, paso: final ? 0 : p }));
  }
  var BUSCADAS = conocimiento_s6_default.busquedas_del_agente || [];
  var busquedaDe = (id) => BUSCADAS.find((b) => b.id === id);
  var respuestaDe = (id) => RESPUESTAS_RAG.find((r) => r.id === id);
  function Respuesta({ texto }) {
    const partes = texto.split(/(\[[a-z_]+\.md\])/g);
    return /* @__PURE__ */ React.createElement("p", { className: "rc-texto" }, partes.map((t, i) => /^\[[a-z_]+\.md\]$/.test(t) ? /* @__PURE__ */ React.createElement("span", { key: i, className: "rc-cita" }, t) : /* @__PURE__ */ React.createElement("span", { key: i }, t)));
  }
  function Fragmentos({ b, citados = [], esperado }) {
    return /* @__PURE__ */ React.createElement("div", { className: "rc-fragmentos" }, b.k3.map((f) => /* @__PURE__ */ React.createElement("div", { key: f.id, className: `rc-frag ${citados.includes(f.documento) ? "citado" : ""} ${f.documento === esperado ? "esperado" : ""}` }, /* @__PURE__ */ React.createElement("div", { className: "rc-doc" }, /* @__PURE__ */ React.createElement("b", null, f.documento), /* @__PURE__ */ React.createElement("span", null, "BM25 ", f.puntaje.toFixed(2))), /* @__PURE__ */ React.createElement("p", null, f.texto))));
  }
  var PIE_RAG = [
    "La pregunta llega al agente de soporte. La documentación de la API de FotoNube está indexada: 28 fragmentos.",
    "El agente decide buscar. Escribe su propia consulta y llama la herramienta buscar_documentos.",
    "Llegan los 3 fragmentos más parecidos, cada uno con su documento. La búsqueda es BM25: por palabras, sin embeddings.",
    "El modelo responde con el dato y cita su documento. El documento citado sí trae el dato.",
    "Otra pregunta: nada en la documentación habla de editar videos. Los fragmentos no sirven, y el agente dice que no lo sabe."
  ];
  function RagCita({ paso = 0, final }) {
    const p = final ? 4 : paso;
    const enAbstencion = p >= 4;
    const id = enAbstencion ? "R-04" : "R-01";
    const r = respuestaDe(id);
    const b = busquedaDe(id);
    if (!r || !b) return /* @__PURE__ */ React.createElement("p", null, "Faltan los datos de ejemplos/datos.");
    const citados = r.evaluacion.citados || [];
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo rag-cita" }, /* @__PURE__ */ React.createElement("div", { className: "rc-columnas" }, /* @__PURE__ */ React.createElement("div", { className: "rc-col" }, /* @__PURE__ */ React.createElement("span", { className: "rc-rotulo" }, "1 · La pregunta"), /* @__PURE__ */ React.createElement("div", { className: "tarjeta" }, /* @__PURE__ */ React.createElement("p", { className: "mediano" }, r.pregunta)), /* @__PURE__ */ React.createElement("div", { className: `rc-llamada ${ver(p >= 1)}` }, /* @__PURE__ */ React.createElement("span", { className: "rc-rotulo" }, "2 · La llamada"), /* @__PURE__ */ React.createElement("code", null, 'buscar_documentos(consulta="', b.consulta, '")'))), /* @__PURE__ */ React.createElement("div", { className: `rc-col ${ver(p >= 2)}` }, /* @__PURE__ */ React.createElement("span", { className: "rc-rotulo" }, "3 · Los fragmentos, k = 3"), /* @__PURE__ */ React.createElement(Fragmentos, { b, citados: p >= 3 ? citados : [], esperado: p >= 3 && !enAbstencion ? r.documento : null })), /* @__PURE__ */ React.createElement("div", { className: `rc-col ${ver(p >= 3)}` }, /* @__PURE__ */ React.createElement("span", { className: "rc-rotulo" }, "4 · La respuesta ", enAbstencion ? "· abstención" : "· con cita"), /* @__PURE__ */ React.createElement("div", { className: `tarjeta ${enAbstencion ? "alerta" : "exito"}` }, /* @__PURE__ */ React.createElement(Respuesta, { texto: r.respuesta })), /* @__PURE__ */ React.createElement("p", { className: "chico texto-suave rc-control" }, enAbstencion ? "✓ No inventa: dice que no lo sabe." : `✓ Trae el dato y cita ${r.documento}, que sí lo contiene.`))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_RAG, paso: p }), /* @__PURE__ */ React.createElement("span", { className: "marca-real" }, marcaReal())));
  }
  var PIE_CUENTA = [
    "Dos formas de darle la documentación al modelo: toda, en cada llamada, o solo tres fragmentos.",
    "Con los 9 documentos del ejemplo, la diferencia es pequeña: son documentos cortos.",
    "Con 300 documentos como estos, el contexto largo pasa de 22 000 tokens por llamada. RAG sigue igual.",
    "Con 3 000, cada llamada pasa de 100 000 tokens y paga la tarifa larga. Cuesta unas 2 000 veces lo de RAG."
  ];
  function RagVsLargo({ paso = 0, final }) {
    const p = final ? 3 : paso;
    const filas = CUENTA.filas;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo rag-largo" }, /* @__PURE__ */ React.createElement("div", { className: "rl-encabezado" }, /* @__PURE__ */ React.createElement("span", null, "Documentos"), /* @__PURE__ */ React.createElement("span", null, "Tokens de entrada por llamada"), /* @__PURE__ */ React.createElement("span", null, "USD por mil llamadas")), filas.map((f, i) => {
      const max = Math.max(f.tokens_contexto_largo, f.tokens_rag);
      const larga = f.tokens_contexto_largo > UMBRAL;
      return /* @__PURE__ */ React.createElement("div", { key: f.documentos, className: `rl-fila ${ver(p > i)}` }, /* @__PURE__ */ React.createElement("div", { className: "rl-docs" }, /* @__PURE__ */ React.createElement("b", null, miles(f.documentos)), /* @__PURE__ */ React.createElement("span", { className: f.real ? "marca-real" : "marca-ilustrativo" }, f.real ? "los del ejemplo" : "calculado")), /* @__PURE__ */ React.createElement("div", { className: "rl-barras" }, /* @__PURE__ */ React.createElement("div", { className: "rl-barra largo", style: { width: `${f.tokens_contexto_largo / max * 100}%` } }, /* @__PURE__ */ React.createElement("span", null, "Toda la documentación: ", miles(f.tokens_contexto_largo), larga ? " · tarifa larga" : "")), /* @__PURE__ */ React.createElement("div", { className: "rl-barra rag", style: { width: `${Math.max(2, f.tokens_rag / max * 100)}%` } }, /* @__PURE__ */ React.createElement("span", null, "3 fragmentos: ", miles(f.tokens_rag)))), /* @__PURE__ */ React.createElement("div", { className: "rl-costos" }, /* @__PURE__ */ React.createElement("span", null, usd(f.usd_por_mil_llamadas_largo, 2)), /* @__PURE__ */ React.createElement("span", { className: "texto-exito" }, usd(f.usd_por_mil_llamadas_rag, 2))));
    }), /* @__PURE__ */ React.createElement("p", { className: "chico texto-suave", style: { margin: "10px 0 0" } }, "Tokens con o200k_base; 80 tokens de salida por llamada. Claude cuenta más: ", miles(conocimiento_reales_s6_default.conteo_anthropic_costo.toda_la_documentacion), " frente a", " ", miles(conocimiento_reales_s6_default.conteo_anthropic_costo.k3_fragmentos), " en el ejemplo real. Las filas de 300 y 3 000 usan el tamaño promedio de estos documentos."), /* @__PURE__ */ React.createElement(Pie, { textos: PIE_CUENTA, paso: p }));
  }
  var TIPOS = [
    { id: "semantica", nombre: "Semántica", guarda: "hechos", ejemplo: "El equipo de soporte trabaja con la versión 4.2 de la app.", c: "var(--t1)" },
    { id: "episodica", nombre: "Episódica", guarda: "lo que pasó", ejemplo: "El ticket T-4127 se resolvió dividiendo el álbum en cuatro partes.", c: "var(--t2)" },
    { id: "procedimental", nombre: "Procedimental", guarda: "reglas o instrucciones", ejemplo: "Las notas de cierre van en una oración, con el ticket, la versión y el error.", c: "var(--t3)" }
  ];
  function TiposMemoria({ paso = 0, final }) {
    const p = final ? 3 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "cajones", "aria-label": "Tres cajones de memoria: semántica, episódica y procedimental" }, TIPOS.map((t, i) => /* @__PURE__ */ React.createElement("div", { key: t.id, className: `cajon ${p > i ? "abierto" : ""}`, style: { "--c": t.c } }, /* @__PURE__ */ React.createElement("div", { className: "cajon-frente" }, /* @__PURE__ */ React.createElement("b", null, t.nombre), /* @__PURE__ */ React.createElement("span", null, "guarda ", t.guarda)), /* @__PURE__ */ React.createElement("div", { className: "cajon-contenido" }, /* @__PURE__ */ React.createElement("p", null, t.ejemplo))))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, "Ejemplos de FotoNube. Los tipos vienen de la psicología (Tulving, 1972) y de CoALA (Sumers et al., 2024)."), /* @__PURE__ */ React.createElement("span", { className: "marca-ilustrativo" }, "Ilustrativo")));
  }
  var PIE_MEMORIA = [
    "Dos conversaciones con el mismo agente. Cada una tiene su thread_id: su propia memoria de corto plazo.",
    "Conversación 1: el equipo cuenta un dato de su trabajo.",
    "El agente llama guardar_en_memoria. El dato queda en el store, dentro de un espacio: fotonube / equipo_soporte.",
    "Conversación 2: otro thread_id. Su historia empieza vacía: no ve la conversación 1.",
    "El agente lee la memoria, busca en la documentación y responde con el dato guardado."
  ];
  function MemoriaConversaciones({ paso = 0, final }) {
    const p = final ? 4 : paso;
    const [c1, c2] = MEMORIA.conversaciones;
    const g = c1.pasos[0];
    const item = c1.store[0];
    const busqueda = c2.pasos.find((x) => x.herramienta === "buscar_documentos");
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo memoria-hilos" }, /* @__PURE__ */ React.createElement("div", { className: "mh-columnas" }, /* @__PURE__ */ React.createElement("div", { className: "mh-hilo" }, /* @__PURE__ */ React.createElement("span", { className: "mh-id" }, 'thread_id = "', c1.thread_id, '"'), /* @__PURE__ */ React.createElement("div", { className: `mh-msg usuario ${ver(p >= 1)}` }, c1.usuario), /* @__PURE__ */ React.createElement("div", { className: `mh-msg herramienta ${ver(p >= 2)}` }, /* @__PURE__ */ React.createElement("code", null, 'guardar_en_memoria(clave="', g.argumentos.clave, '", …)')), /* @__PURE__ */ React.createElement("div", { className: `mh-msg agente ${ver(p >= 2)}` }, c1.respuesta)), /* @__PURE__ */ React.createElement("div", { className: `mh-store ${ver(p >= 2)}` }, /* @__PURE__ */ React.createElement("span", { className: "mh-rotulo" }, "store · memoria de largo plazo"), /* @__PURE__ */ React.createElement("div", { className: `mh-cajon ${p >= 2 ? "abierto" : ""}` }, /* @__PURE__ */ React.createElement("span", { className: "mh-espacio" }, "(", item.espacio.map((x) => `"${x}"`).join(", "), ")"), /* @__PURE__ */ React.createElement("b", null, item.clave), /* @__PURE__ */ React.createElement("span", null, item.valor.valor)), /* @__PURE__ */ React.createElement("span", { className: `mh-flecha ${ver(p >= 4)}` }, "↓ la lee la conversación 2")), /* @__PURE__ */ React.createElement("div", { className: `mh-hilo ${ver(p >= 3)}` }, /* @__PURE__ */ React.createElement("span", { className: "mh-id" }, 'thread_id = "', c2.thread_id, '"'), /* @__PURE__ */ React.createElement("div", { className: "mh-msg usuario" }, c2.usuario), /* @__PURE__ */ React.createElement("div", { className: `mh-msg herramienta ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("code", null, "leer_memoria()")), /* @__PURE__ */ React.createElement("div", { className: `mh-msg herramienta ${ver(p >= 4)}` }, /* @__PURE__ */ React.createElement("code", null, 'buscar_documentos(consulta="', busqueda.argumentos.consulta, '")')), /* @__PURE__ */ React.createElement("div", { className: `mh-msg agente ${ver(p >= 4)}` }, c2.respuesta))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement(Pie, { textos: PIE_MEMORIA, paso: p }), /* @__PURE__ */ React.createElement("span", { className: "marca-real" }, marcaReal())));
  }
  var PRUEBAS = [
    { etapa: "Recuperación y cita", prueba: "Una pregunta con su documento esperado.", espera: "El documento está entre los recuperados, y la respuesta lo cita.", res: "pasa" },
    { etapa: "Abstención", prueba: "Una pregunta sin respuesta en los documentos.", espera: "El agente dice que no lo sabe, sin inventar.", res: "pasa" },
    { etapa: "Memoria", prueba: "Un dato guardado en otra conversación.", espera: "Lo recupera en una conversación nueva, con otro thread_id.", res: "falla" },
    { etapa: "Fuentes que se contradicen", prueba: "Dos documentos dicen cosas distintas.", espera: "La respuesta señala el choque y cita los dos.", res: "pasa" }
  ];
  function PruebasCapa5({ paso = 0, final }) {
    const p = final ? PRUEBAS.length + 1 : paso;
    return /* @__PURE__ */ React.createElement("div", { className: "programa-cuerpo" }, /* @__PURE__ */ React.createElement("div", { className: "pc5-tabla", role: "table" }, /* @__PURE__ */ React.createElement("div", { className: "pc5-fila encabezado", role: "row" }, /* @__PURE__ */ React.createElement("span", null, "Etapa"), /* @__PURE__ */ React.createElement("span", null, "La prueba"), /* @__PURE__ */ React.createElement("span", null, "Qué se espera"), /* @__PURE__ */ React.createElement("span", null, "Resultado")), PRUEBAS.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: x.etapa, role: "row", className: `pc5-fila ${ver(p > i)}` }, /* @__PURE__ */ React.createElement("b", null, x.etapa), /* @__PURE__ */ React.createElement("span", null, x.prueba), /* @__PURE__ */ React.createElement("span", null, x.espera), /* @__PURE__ */ React.createElement("span", { className: `pc5-res ${ver(p > PRUEBAS.length)} ${x.res === "pasa" ? "res-pasa" : "res-falla"}` }, x.res)))), /* @__PURE__ */ React.createElement("div", { className: "fila-marcas" }, /* @__PURE__ */ React.createElement("p", { className: "pie-programa" }, p > PRUEBAS.length ? "Cada prueba va a la tabla de resultados, con las columnas del Anexo J.7. Una falla también se registra." : "Las pruebas de la capa 5: una fila por etapa, con lo que se espera de cada una."), /* @__PURE__ */ React.createElement("span", { className: "marca-ilustrativo" }, "Resultados ilustrativos")));
  }

  // src/principal.jsx
  var { useState: useState3, useEffect: useEffect2 } = React;
  var REGISTRO = {
    minimapa: { componente: Minimapa, pasos: 0 },
    "abrir-model": { componente: AbrirModel, pasos: 1, titulo: "El nodo model, por dentro" },
    "mapa-61": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "61" } },
    "mapa-62": { componente: MapaSesion, pasos: 1, titulo: "El mapa de la sesión", props: { modo: "62" } },
    "mapa-sintesis": { componente: MapaSesion, pasos: 0, titulo: "Síntesis", props: { modo: "sintesis" } },
    // Bloque 6.1
    "ventana-se-llena": { componente: VentanaSeLlena, pasos: 5, titulo: "La ventana se llena" },
    "curva-u": { componente: CurvaU, pasos: 3, titulo: "Perdido en el medio" },
    "cuatro-fallas": { componente: CuatroFallas, pasos: 4, titulo: "Cuatro fallas" },
    controles: { componente: Controles, pasos: 5, titulo: "Recortar, resumir, limitar" },
    "demo-ventana": { componente: DemoVentana, pasos: 0, titulo: "Demostración: cuánto ocupa un texto" },
    // Bloque 6.2
    "cuatro-estrategias": { componente: CuatroEstrategias, pasos: 4, titulo: "Cuatro estrategias" },
    "rag-cita": { componente: RagCita, pasos: 4, titulo: "Una pregunta, sus fragmentos y su cita" },
    "rag-vs-largo": { componente: RagVsLargo, pasos: 3, titulo: "La cuenta del costo" },
    "tipos-memoria": { componente: TiposMemoria, pasos: 3, titulo: "Tres tipos de memoria" },
    "memoria-conversaciones": { componente: MemoriaConversaciones, pasos: 4, titulo: "La memoria entre conversaciones" },
    "pruebas-capa5": { componente: PruebasCapa5, pasos: 5, titulo: "Las pruebas de la capa 5" }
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
  window.ProgramasS6 = { REGISTRO, actualizar };
  montar();
})();
