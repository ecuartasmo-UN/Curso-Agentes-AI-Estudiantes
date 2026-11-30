/* Programas del bloque 4.2: el espectro de autonomía, los grafos de LangGraph, el precio de la autonomía,
   el árbol de decisión y la capa 3. Los datos del triaje salen de ejemplos/triaje_s4.py y los de la cuenta
   de los errores, de ejemplos/cuentas_s4.py (ver datos.jsx). */
import { useFuentes, useIdSvg, Particulas, Pie, Ilustrativo, ver } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, caminoFlecha } from './grafo.jsx';
import { TR, CU, usd } from './datos.jsx';
import { resaltarPython } from './agente.jsx';

const { useState } = React;

const FORMAS = TR.tres_formas_r01;
const veces = (a, b) => (a / b).toFixed(1);

/* ---------------------------------------------------------------- la misma tarea, tres formas */
const PIE_FORMAS = [
  'La misma tarea: el triaje del reporte R-01 de FotoNube. La resolvemos de tres formas.',
  'El LLM directo: una sola llamada, como la capa 2. No hay ruta que elegir.',
  'El flujo: pasos fijos. Después de clasificar, el código elige la ruta.',
  'El agente: el ciclo del bloque 4.1. El modelo elige cada paso.',
  'Quién decide la ruta: nadie en el LLM directo, el código en el flujo y el modelo en el agente.',
  'Más autonomía, más pasos y más costo. Los contadores salen de una corrida simulada.',
];

function Contadores({ forma, visible }) {
  const f = FORMAS[forma];
  return (
    <div className={`tf-contador ${ver(visible)}`}>
      <div><b>{f.pasos}</b><span>{f.pasos === 1 ? 'paso' : 'pasos'}</span></div>
      <div><b>{f.llamadas_modelo}</b><span>{f.llamadas_modelo === 1 ? 'llamada al modelo' : 'llamadas al modelo'}</span></div>
      <div><b>{usd(f.costo_usd, 6)}</b><span>costo</span></div>
    </div>
  );
}

export function TresFormas({ paso = 0, final, quieto }) {
  useFuentes();
  const id = useIdSvg('punta-formas');
  const p = final ? 5 : paso;
  const decide = p >= 4;
  // LLM directo
  const D = {
    reporte: nodo(185, 60, 150, 50, 'pildora'),
    modelo: nodo(185, 190, 190, 76),
    respuesta: nodo(185, 320, 170, 50, 'pildora'),
  };
  // Flujo
  const F = {
    reporte: nodo(585, 60, 140, 50, 'pildora'),
    clasificar: nodo(585, 160, 170, 64),
    buscar: nodo(705, 262, 150, 60),
    responder: nodo(585, 345, 170, 60),
  };
  // Agente
  const A = {
    reporte: nodo(980, 60, 140, 50, 'pildora'),
    modelo: nodo(940, 180, 160, 72),
    herramientas: nodo(1100, 290, 170, 62),
    respuesta: nodo(940, 350, 150, 50, 'pildora'),
  };
  const bucle = caminoFlecha(A.herramientas, A.modelo, -34);
  return (
    <div className="programa-cuerpo tres-formas">
      <p className="tf-caso"><b>R-01</b> «Desde ayer la app se cierra cada vez que subo una foto desde la galería…»</p>
      <svg className="diagrama" viewBox="0 0 1200 420" role="img" aria-label="La misma tarea resuelta de tres formas: LLM directo, flujo y agente">
        <defs>
          <Punta id={id} />
        </defs>
        {/* LLM directo */}
        <g className={ver(p >= 1)}>
          <text x={185} y={14} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo">LLM directo</text>
          <Flecha de={D.reporte} a={D.modelo} idPunta={id} />
          <Flecha de={D.modelo} a={D.respuesta} idPunta={id} />
          <Nodo n={D.reporte} titulo="Reporte" px={18} />
          <Nodo n={D.modelo} titulo="Modelo" sub="una sola llamada" px={21} pxSub={14} />
          <Nodo n={D.respuesta} titulo="Respuesta" px={18} />
          <g className={ver(decide)}>
            <Chip x={185} y={398} texto="sin ruta que elegir" px={15} clase="chip-tenue" />
          </g>
        </g>
        {/* Flujo */}
        <g className={ver(p >= 2)}>
          <text x={600} y={14} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo">Flujo</text>
          <Flecha de={F.reporte} a={F.clasificar} idPunta={id} />
          <Flecha de={F.clasificar} a={F.buscar} punteada idPunta={id} clase={decide ? 'flecha-encendida-2' : ''} rotulo="fallo" pxRotulo={14} />
          <Flecha de={F.clasificar} a={F.responder} punteada idPunta={id} clase={decide ? 'flecha-encendida-2' : ''} rotulo="otra" pxRotulo={14} desplazar={{ x: -34, y: -8 }} />
          <Flecha de={F.buscar} a={F.responder} idPunta={id} />
          <Nodo n={F.reporte} titulo="Reporte" px={18} />
          <Nodo n={F.clasificar} titulo="Clasificar" sub="usa el LLM" px={20} pxSub={14} clase={decide ? 'acento-2 nodo-encendido' : ''} />
          <Nodo n={F.buscar} titulo="Buscar" sub="código" px={19} pxSub={14} />
          <Nodo n={F.responder} titulo="Responder" sub="usa el LLM" px={19} pxSub={14} />
          <g className={ver(decide)}>
            <Chip x={585} y={398} texto="decide el código" px={15} clase="chip-acento-2" />
          </g>
        </g>
        {/* Agente */}
        <g className={ver(p >= 3)}>
          <text x={1015} y={14} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo">Agente</text>
          <Flecha de={A.reporte} a={A.modelo} idPunta={id} />
          <Flecha de={A.modelo} a={A.herramientas} curva={-34} idPunta={id} clase={decide ? 'flecha-encendida' : ''} />
          <Flecha de={A.herramientas} a={A.modelo} curva={-34} idPunta={id} clase={decide ? 'flecha-encendida' : ''} />
          <Flecha de={A.modelo} a={A.respuesta} idPunta={id} clase={decide ? 'flecha-encendida' : ''} />
          {p >= 3 ? <Particulas d={bucle.d} n={2} c="var(--acento)" dur={2.8} r={5} quieto={quieto} /> : null}
          <Nodo n={A.reporte} titulo="Reporte" px={18} />
          <Nodo n={A.modelo} titulo="Modelo" sub="elige el paso" px={20} pxSub={14} clase={decide ? 'acento nodo-encendido' : ''} />
          <Nodo n={A.herramientas} titulo="Herramientas" sub="buscar y asignar" px={18} pxSub={14} />
          <Nodo n={A.respuesta} titulo="Respuesta" px={18} />
          <g className={ver(decide)}>
            <Chip x={1015} y={398} texto="decide el modelo" px={15} clase="chip-acento" />
          </g>
        </g>
      </svg>
      <div className="tf-contadores">
        <Contadores forma="llm_directo" visible={p >= 5} />
        <Contadores forma="flujo" visible={p >= 5} />
        <Contadores forma="agente" visible={p >= 5} />
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_FORMAS} paso={p} />
        <Ilustrativo texto="Simulado · o200k_base" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- el grafo del flujo (se usa en varios programas) */
function nodosFlujo(x0 = 0, y0 = 0, s = 1) {
  return {
    inicio: nodo(x0 + 300 * s, y0 + 36 * s, 130 * s, 44 * s, 'pildora'),
    clasificar: nodo(x0 + 300 * s, y0 + 134 * s, 180 * s, 62 * s),
    buscar: nodo(x0 + 478 * s, y0 + 238 * s, 160 * s, 62 * s),
    responder: nodo(x0 + 300 * s, y0 + 336 * s, 180 * s, 62 * s),
    fin: nodo(x0 + 300 * s, y0 + 430 * s, 130 * s, 44 * s, 'pildora'),
  };
}

/* luz: qué partes se iluminan. visibles: qué partes se ven. */
function GrafoFlujo({ N, id, s = 1, visibles = {}, luz = {}, subs = true, rotulos = true }) {
  const v = (k) => visibles[k] !== false;
  return (
    <g>
      <g className={ver(v('inicio'))}>
        <Flecha de={N.inicio} a={N.clasificar} idPunta={id} clase={luz.inicio ? 'flecha-encendida' : ''} />
      </g>
      <g className={ver(v('condicional'))}>
        <Flecha de={N.clasificar} a={N.buscar} punteada idPunta={id} pxRotulo={14 * s} rotulo={rotulos ? 'fallo de la app' : null}
          clase={luz.condicional ? 'flecha-encendida-2' : ''} desplazar={{ x: 26 * s, y: -10 * s }} />
        <Flecha de={N.clasificar} a={N.responder} punteada idPunta={id} pxRotulo={14 * s} rotulo={rotulos ? 'otra categoría' : null}
          clase={luz.condicional ? 'flecha-encendida-2' : ''} />
      </g>
      <g className={ver(v('buscar_responder'))}>
        <Flecha de={N.buscar} a={N.responder} idPunta={id} clase={luz.fijas ? 'flecha-encendida' : ''} />
      </g>
      <g className={ver(v('fin'))}>
        <Flecha de={N.responder} a={N.fin} idPunta={id} clase={luz.fijas ? 'flecha-encendida' : ''} />
      </g>
      <g className={ver(v('inicio'))}>
        <Nodo n={N.inicio} titulo="START" px={16 * s} familia="Inter" pesoTitulo={600} clase={luz.inicio || luz.extremos ? 'acento nodo-encendido' : 'nodo-tenue'} />
      </g>
      <g className={ver(v('nodos'))}>
        <Nodo n={N.clasificar} titulo="clasificar" sub={subs ? 'usa el LLM' : null} px={19 * s} pxSub={13 * s} familia="Inter" clase={luz.nodos || luz.clasificar ? 'acento nodo-encendido' : ''} />
        <Nodo n={N.buscar} titulo="buscar" sub={subs ? 'código' : null} px={19 * s} pxSub={13 * s} familia="Inter" clase={luz.nodos ? 'acento nodo-encendido' : ''} />
        <Nodo n={N.responder} titulo="responder" sub={subs ? 'usa el LLM' : null} px={19 * s} pxSub={13 * s} familia="Inter" clase={luz.nodos ? 'acento nodo-encendido' : ''} />
      </g>
      <g className={ver(v('fin'))}>
        <Nodo n={N.fin} titulo="END" px={16 * s} familia="Inter" pesoTitulo={600} clase={luz.extremos ? 'acento nodo-encendido' : 'nodo-tenue'} />
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------- construir un grafo */
const PIEZAS_GRAFO = ['El estado', 'Los nodos', 'Las aristas', 'La arista condicional', 'START y END'];
const PIE_CONSTRUIR = [
  'Armamos el flujo del triaje como un grafo de LangGraph. Empieza vacío.',
  'El estado: lo que el grafo recuerda entre pasos. Cada nodo lo lee y lo actualiza.',
  'Los nodos: tres funciones. Clasificar y responder usan el LLM; buscar es código.',
  'Una arista: el grafo empieza en clasificar. START marca el inicio.',
  'Una arista condicional: una función elige la ruta. Si es un fallo de la app, sigue buscar.',
  'Otra arista fija: de buscar a responder.',
  'END marca el fin. Es el mismo grafo que dibuja draw_mermaid().',
];
const PIEZA_DEL_PASO = [-1, 0, 1, 2, 3, 2, 4];

export function ConstruirGrafo({ paso = 0, final }) {
  useFuentes();
  const id = useIdSvg('punta-construir');
  const p = final ? 6 : paso;
  const N = nodosFlujo(340, 4, 1);
  const visibles = { inicio: p >= 3, nodos: p >= 2, condicional: p >= 4, buscar_responder: p >= 5, fin: p >= 6 };
  const luz = final ? {} : { nodos: p === 2, inicio: p === 3, condicional: p === 4, fijas: p === 5, extremos: p === 6 };
  const campos = ['reporte', 'categoria', 'problema', 'respuesta'];
  const pieza = final ? -1 : PIEZA_DEL_PASO[p];
  return (
    <div className="programa-cuerpo construir-grafo">
      <svg className="diagrama" viewBox="0 0 900 470" role="img" aria-label="El flujo del triaje armado como grafo: estado, nodos, aristas, arista condicional, START y END">
        <defs>
          <Punta id={id} />
        </defs>
        <rect x={330} y={0} width={560} height={466} rx={18} className="lienzo-grafo" />
        <g className={ver(p >= 1)}>
          <g className={`nodo ${p === 1 && !final ? 'acento nodo-encendido' : 'acento-2'}`}>
            <rect x={20} y={60} width={270} height={250} rx={16} />
          </g>
          <text x={155} y={96} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} className="t-titulo">Estado: Triaje</text>
          {campos.map((c, i) => (
            <g key={c}>
              <rect x={48} y={128 + i * 44} width={214} height={34} rx={8} className="campo-estado" />
              <text x={155} y={145 + i * 44} textAnchor="middle" dominantBaseline="central" fontSize={17} className="t-codigo">{c}</text>
            </g>
          ))}
        </g>
        <GrafoFlujo N={N} id={id} visibles={visibles} luz={luz} />
      </svg>
      <ol className="piezas-grafo" aria-label="Las piezas de un grafo">
        {PIEZAS_GRAFO.map((t, i) => (
          <li key={t} className={`${i === pieza ? 'activa' : ''} ${final || PIEZA_DEL_PASO.slice(0, p + 1).includes(i) ? 'vista' : ''}`}>{t}</li>
        ))}
      </ol>
      <Pie textos={PIE_CONSTRUIR} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- leer un grafo corto */
export const LINEAS_GRAFO = TR.programa;

const PASOS_GRAFO = [
  { lineas: [], concepto: '', texto: 'Un grafo de 12 líneas: el flujo del triaje. Lo leemos por partes, sin escribir código.' },
  { lineas: [1], concepto: 'El estado', texto: 'Crea un grafo vacío. Triaje es su estado: el reporte, la categoría, el problema y la respuesta.' },
  { lineas: [2, 3, 4], concepto: 'Los nodos', texto: 'Agrega tres nodos. Cada uno tiene un nombre y la función que corre.' },
  { lineas: [5], concepto: 'Una arista', texto: 'Una arista fija: desde START, el grafo siempre empieza en clasificar.' },
  { lineas: [6, 7], concepto: 'La función de ruta', texto: 'Una función que lee el estado. Devuelve «buscar» si es un fallo de la app. Si no, «responder».' },
  { lineas: [8], concepto: 'La arista condicional', texto: 'Después de clasificar, la función ruta elige el nodo siguiente. Aquí decide el código.' },
  { lineas: [9, 10], concepto: 'Las aristas fijas', texto: 'De buscar se pasa a responder. De responder, al final: END.' },
  { lineas: [11, 12], concepto: 'Compilar y correr', texto: 'compile() arma el grafo. invoke() lo corre con un reporte y devuelve el estado final.' },
];

const PALABRAS = new Set(['def', 'return', 'if', 'else', 'for', 'in']);
function resaltarGrafo(linea) {
  const partes = [];
  const re = /("[^"]*")|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?=\()|(\b[A-Za-z_][A-Za-z_0-9]*\b)|([^"A-Za-z_]+)/g;
  let m;
  let i = 0;
  while ((m = re.exec(linea))) {
    if (m[1]) partes.push(<span key={i++} className="c-texto">{m[1]}</span>);
    else if (m[2]) partes.push(<span key={i++} className="c-funcion">{m[2]}</span>);
    else if (m[3]) partes.push(<span key={i++} className={PALABRAS.has(m[3]) ? 'c-clave' : m[3] === 'START' || m[3] === 'END' ? 'c-constante' : ''}>{m[3]}</span>);
    else partes.push(<span key={i++}>{m[4]}</span>);
  }
  return partes;
}

function luzDeLectura(p) {
  switch (p) {
    case 1: return { visibles: { inicio: false, nodos: false, condicional: false, buscar_responder: false, fin: false }, luz: {}, estado: true };
    case 2: return { visibles: { inicio: false, condicional: false, buscar_responder: false, fin: false }, luz: { nodos: true } };
    case 3: return { visibles: { condicional: false, buscar_responder: false, fin: false }, luz: { inicio: true } };
    case 4: return { visibles: { condicional: false, buscar_responder: false, fin: false }, luz: { clasificar: true }, ruta: true };
    case 5: return { visibles: { buscar_responder: false, fin: false }, luz: { condicional: true }, ruta: true };
    case 6: return { visibles: {}, luz: { fijas: true, extremos: true } };
    case 7: return { visibles: {}, luz: { inicio: true, condicional: true, fijas: true }, recorrido: true };
    default: return { visibles: {}, luz: {} };
  }
}

export function LeerGrafo({ paso = 0, final }) {
  useFuentes();
  const id = useIdSvg('punta-leer');
  const p = final ? 0 : paso;
  const actual = PASOS_GRAFO[Math.min(p, PASOS_GRAFO.length - 1)];
  const L = final ? { visibles: {}, luz: {} } : luzDeLectura(p);
  const N = nodosFlujo(-120, 20, 0.86);
  return (
    <div className="programa-cuerpo">
      <div className={`leer-grafo ${p >= 1 ? 'leyendo' : ''} ${final ? 'final' : ''}`}>
        <pre className="lp-codigo" aria-label="Un grafo de LangGraph en 12 líneas de Python">
          {LINEAS_GRAFO.map((l, i) => (
            <div key={i} className={`lp-linea ${actual.lineas.includes(i + 1) ? 'activa' : ''}`}>
              <span className="lp-numero">{i + 1}</span>
              <span className="lp-texto">{resaltarGrafo(l)}</span>
            </div>
          ))}
        </pre>
        <svg className="diagrama lg-grafo" viewBox="0 0 400 420" role="img" aria-label="El grafo que arman las 12 líneas">
          <defs>
            <Punta id={id} />
          </defs>
          <text x={138} y={8} textAnchor="middle" dominantBaseline="central" fontSize={16} className={L.estado ? 't-acento' : 't-suave'} fontWeight={700}>
            estado: Triaje
          </text>
          <GrafoFlujo N={N} id={id} s={0.86} visibles={L.visibles} luz={L.luz} subs={false} />
          {L.ruta ? <Chip x={N.clasificar.x + 130} y={N.clasificar.y + 6} texto="ruta(estado)" px={14} clase="chip-acento-2" /> : null}
        </svg>
      </div>
      {!final ? (
        <div className="lp-explicacion tarjeta acento" aria-live="polite">
          {actual.concepto ? <span className="lp-concepto">{actual.concepto}</span> : null}
          <p>{actual.texto}</p>
          {L.recorrido ? <p className="chico texto-suave lg-ruta">En la corrida, la ruta fue START → clasificar → buscar → responder → END. La categoría salió de un modelo simulado.</p> : null}
        </div>
      ) : (
        <p className="mediano lg-resumen">Las 12 líneas arman el grafo de la derecha: el estado, tres nodos, aristas fijas y una arista condicional.</p>
      )}
      <p className="chico texto-suave lp-nota">Arriba del grafo van los import, el estado Triaje y las tres funciones de los nodos.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- un agente también es un grafo */
const PIE_FLUJO_AGENTE = [
  'Los dos son grafos de LangGraph. Sus aristas condicionales van con línea punteada.',
  'En el flujo, la arista condicional es código: la función ruta lee la categoría.',
  'En el agente, la decide la respuesta del modelo: si pidió herramientas, sigue tools.',
];

export function FlujoYAgente({ paso = 0, final }) {
  useFuentes();
  const id = useIdSvg('punta-fya');
  const p = final ? 2 : paso;
  const N = nodosFlujo(-40, 24, 0.9);
  const I = nodo(800, 56, 130, 44, 'pildora');
  const M = nodo(800, 176, 170, 70);
  const T = nodo(1085, 316, 170, 70);
  const E = nodo(800, 410, 130, 44, 'pildora');
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama" viewBox="0 0 1200 470" role="img" aria-label="El grafo del flujo al lado del grafo de create_agent">
        <defs>
          <Punta id={id} />
        </defs>
        <text x={230} y={10} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-acento-2">Flujo</text>
        <text x={900} y={10} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-acento">Agente: create_agent</text>
        <GrafoFlujo N={N} id={id} s={0.9} luz={{ condicional: p >= 1 }} subs={false} />
        <g className={ver(p >= 1)}>
          <Chip x={92} y={N.clasificar.y + 86} texto="decide el código" px={15} clase="chip-acento-2" />
        </g>
        <line x1={620} y1={30} x2={620} y2={450} className="separador" />
        <Flecha de={I} a={M} idPunta={id} />
        <Flecha de={M} a={T} curva={-40} punteada rotulo="pidió herramientas" idPunta={id} clase={p >= 2 ? 'flecha-encendida' : ''} />
        <Flecha de={T} a={M} curva={-40} punteada rotulo="resultado" idPunta={id} clase={p >= 2 ? 'flecha-encendida' : ''} />
        <Flecha de={M} a={E} punteada rotulo="no pidió" idPunta={id} clase={p >= 2 ? 'flecha-encendida' : ''} />
        <Nodo n={I} titulo="START" px={16} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
        <Nodo n={M} titulo="model" sub="llama al modelo" px={21} pxSub={14} familia="Inter" clase={p >= 2 ? 'acento nodo-encendido' : ''} />
        <Nodo n={T} titulo="tools" sub="corre las herramientas" px={21} pxSub={14} familia="Inter" />
        <Nodo n={E} titulo="END" px={16} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
        <g className={ver(p >= 2)}>
          <Chip x={1060} y={150} texto="decide el modelo" px={15} clase="chip-acento" />
        </g>
      </svg>
      <Pie textos={PIE_FLUJO_AGENTE} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- la cuenta de los errores */
const CURVAS = [
  { p: '0.99', c: 'var(--exito)' },
  { p: '0.95', c: 'var(--acento)' },
  { p: '0.90', c: 'var(--aviso)' },
  { p: '0.80', c: 'var(--alerta)' },
];
const PIE_ERRORES = [
  'Si cada paso acierta con probabilidad p, n pasos seguidos aciertan con p elevado a n.',
  'Con p = 0.99, a los 20 pasos todavía acierta el 82 % de las veces.',
  'Con p = 0.95, a los 10 pasos acierta el 60 %. A los 20, el 36 %.',
  'Con p = 0.90, a los 20 pasos acierta el 12 %.',
  'Con p = 0.80, a los 20 pasos casi nunca acierta: el 1 %.',
];

const dos = (v) => v.toFixed(2);
const pct = (v) => `${Math.round(v * 100)} %`;

export function CuentaErrores({ paso = 0, final, interactivo = false }) {
  useFuentes();
  const p = final ? 4 : paso;
  const [propio, setPropio] = useState(0.97);
  const W = 640;
  const H = 300;
  const x0 = 70;
  const y0 = 20;
  const X = (n) => x0 + ((n - 1) / 19) * W;
  const Y = (v) => y0 + H - v * H;
  const curva = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${X(i + 1).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  const valsPropio = Array.from({ length: 20 }, (_, i) => propio ** (i + 1));
  return (
    <div className="programa-cuerpo cuenta-errores">
      <div className="ce-cuerpo">
        <svg className="diagrama" viewBox="0 0 850 390" role="img" aria-label="La probabilidad de acertar todos los pasos, de 1 a 20 pasos, para cuatro valores de p">
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line x1={x0} y1={Y(v)} x2={x0 + W} y2={Y(v)} className="rejilla" />
              <text x={x0 - 12} y={Y(v)} textAnchor="end" dominantBaseline="central" fontSize={15} className="t-suave">{v.toFixed(2)}</text>
            </g>
          ))}
          {[1, 5, 10, 15, 20].map((n) => (
            <text key={n} x={X(n)} y={y0 + H + 22} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-suave">{n}</text>
          ))}
          <text x={x0 + W / 2} y={y0 + H + 52} textAnchor="middle" dominantBaseline="central" fontSize={16} className="t-suave">pasos seguidos (n)</text>
          <line x1={X(10)} y1={y0} x2={X(10)} y2={y0 + H} className="guia" />
          {CURVAS.map((k, i) => {
            const vals = CU.errores[k.p];
            return (
              <g key={k.p} className={ver(i < p)}>
                <path d={curva(vals)} fill="none" stroke={k.c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={X(20)} cy={Y(vals[19])} r={6} fill={k.c} />
                <text x={X(20) + 12} y={Y(vals[19])} dominantBaseline="central" fontSize={16} fontWeight={700} fill={k.c}>p = {k.p}</text>
              </g>
            );
          })}
          {interactivo ? (
            <g>
              <path d={curva(valsPropio)} fill="none" stroke="var(--acento-2)" strokeWidth={3} strokeDasharray="8 7" />
            </g>
          ) : null}
        </svg>
        <table className="tabla-datos ce-tabla">
          <thead>
            <tr><th>p</th><th>10 pasos</th><th>20 pasos</th></tr>
          </thead>
          <tbody>
            {CURVAS.map((k, i) => (
              <tr key={k.p} className={ver(i < p)}>
                <td><span className="punto-leyenda" style={{ background: k.c }} />{k.p}</td>
                <td>{dos(CU.errores[k.p][9])}</td>
                <td>{dos(CU.errores[k.p][19])}</td>
              </tr>
            ))}
            {interactivo ? (
              <tr className="ce-propio">
                <td><span className="punto-leyenda raya" />{propio.toFixed(3)}</td>
                <td>{dos(valsPropio[9])}</td>
                <td>{dos(valsPropio[19])}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {interactivo ? (
        <label className="ce-control">
          <span>Prueba tu propio p:</span>
          <input type="range" min="0.5" max="0.999" step="0.001" value={propio} onChange={(e) => setPropio(Number(e.target.value))} />
          <b>{propio.toFixed(3)}</b>
          <span className="texto-suave">a los 20 pasos: {pct(valsPropio[19])}</span>
        </label>
      ) : null}
      <div className="fila-marcas">
        <Pie textos={PIE_ERRORES} paso={p} />
        <Ilustrativo texto="Cuenta, no corrida" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- el árbol con evidencia */
const PIE_ARBOL = [
  'El árbol de la sesión 1, recorrido con el triaje de R-01. En cada rama, lo que cuesta.',
  'Una sola llamada lleva en el prompt todos los problemas conocidos. Ya cuesta más que el flujo.',
  'Los pasos son siempre los mismos: clasificar, buscar si es un fallo y responder. Es un flujo.',
  `Un agente daría ${FORMAS.agente.pasos} pasos con ${FORMAS.agente.llamadas_modelo} llamadas al modelo. Costaría ${veces(FORMAS.agente.costo_usd, FORMAS.flujo.costo_usd)} veces lo que cuesta el flujo.`,
  'Con R-01, el árbol llega a un flujo. El Laboratorio 4B lo pone a prueba con ocho reportes.',
];

export function ArbolEvidencia({ paso = 0, final }) {
  useFuentes();
  const id = useIdSvg('punta-arbol');
  const p = final ? 4 : paso;
  const P1 = nodo(290, 50, 560, 70);
  const P2 = nodo(290, 180, 560, 70);
  const P3 = nodo(290, 310, 560, 70);
  const R1 = nodo(935, 50, 450, 70);
  const R2 = nodo(935, 180, 450, 70);
  const R3 = nodo(935, 310, 450, 70);
  const f = FORMAS;
  return (
    <div className="programa-cuerpo arbol-evidencia">
      <svg className="diagrama" viewBox="0 0 1200 420" role="img" aria-label="El árbol de decisión recorrido con el triaje de R-01, con el costo de cada rama">
        <defs>
          <Punta id={id} />
        </defs>
        {/* Pregunta 1 */}
        <Flecha de={P1} a={R1} idPunta={id} rotulo="sí" pxRotulo={15} clase={p >= 1 ? 'flecha-tenue' : ''} />
        <Flecha de={P1} a={P2} idPunta={id} rotulo="no" pxRotulo={15} clase={p >= 1 ? 'flecha-encendida' : ''} />
        <Nodo n={P1} titulo="¿Una sola llamada al modelo resuelve la tarea?" px={21} familia="Inter" pesoTitulo={600} clase={p === 1 && !final ? 'acento nodo-encendido' : ''} />
        <Nodo n={R1} titulo="LLM directo" sub={p >= 1 ? `${f.llm_directo.pasos} paso · ${usd(f.llm_directo.costo_usd, 6)}` : ' '} px={21} pxSub={15} clase={p >= 1 ? 'nodo-apagado' : ''} />
        {/* Pregunta 2 */}
        <g className={ver(p >= 1)}>
          <Flecha de={P2} a={R2} idPunta={id} rotulo="sí" pxRotulo={15} clase={p >= 2 ? 'flecha-encendida' : ''} />
          <Flecha de={P2} a={P3} idPunta={id} rotulo="no" pxRotulo={15} clase={p >= 2 ? 'flecha-tenue' : ''} />
          <Nodo n={P2} titulo="¿Los pasos son siempre los mismos?" px={21} familia="Inter" pesoTitulo={600} clase={p === 2 && !final ? 'acento nodo-encendido' : ''} />
          <Nodo n={R2} titulo="Flujo" sub={p >= 2 ? `${f.flujo.pasos} pasos · ${usd(f.flujo.costo_usd, 6)}` : ' '} px={21} pxSub={15} clase={p >= 2 ? 'acento-2 nodo-encendido' : ''} />
        </g>
        {/* Pregunta 3 */}
        <g className={ver(p >= 3)}>
          <Flecha de={P3} a={R3} idPunta={id} rotulo="sí" pxRotulo={15} clase="flecha-tenue" />
          <Nodo n={P3} titulo="¿El camino depende de lo que encuentra?" px={21} familia="Inter" pesoTitulo={600} clase="nodo-apagado" />
          <Nodo n={R3} titulo="Agente" sub={`${f.agente.pasos} pasos · ${usd(f.agente.costo_usd, 6)}`} px={21} pxSub={15} clase="nodo-apagado" />
        </g>
        <g className={ver(p >= 4)}>
          <Chip x={935} y={392} texto={`El agente costaría ${veces(f.agente.costo_usd, f.flujo.costo_usd)} veces el flujo`} px={16} clase="chip-acento-2" />
        </g>
      </svg>
      <div className="fila-marcas">
        <Pie textos={PIE_ARBOL} paso={p} />
        <Ilustrativo texto="Simulado · tokens con o200k_base" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- el grafo del proyecto: un ejemplo */
export function GrafoProyecto() {
  useFuentes();
  const id = useIdSvg('punta-proyecto');
  const I = nodo(330, 34, 130, 44, 'pildora');
  const C = nodo(330, 128, 190, 66);
  const Es = nodo(100, 238, 180, 66);
  const Inv = nodo(580, 238, 230, 78);
  const R = nodo(330, 340, 190, 66);
  const F = nodo(330, 436, 130, 44, 'pildora');
  return (
    <div className="programa-cuerpo grafo-proyecto">
      <svg className="diagrama" viewBox="-10 0 730 470" role="img" aria-label="Ejemplo de grafo de un proyecto: un flujo con un paso agente">
        <defs>
          <Punta id={id} />
        </defs>
        <Flecha de={I} a={C} idPunta={id} />
        <Flecha de={C} a={Es} punteada idPunta={id} rotulo="sin categoría" pxRotulo={14} desplazar={{ x: -30, y: -8 }} />
        <Flecha de={C} a={Inv} punteada idPunta={id} rotulo="fallo de la app" pxRotulo={14} desplazar={{ x: 36, y: -8 }} />
        <Flecha de={C} a={R} punteada idPunta={id} rotulo="otra" pxRotulo={14} />
        <Flecha de={Inv} a={R} idPunta={id} />
        <Flecha de={Es} a={F} curva={50} idPunta={id} />
        <Flecha de={R} a={F} idPunta={id} />
        <Nodo n={I} titulo="START" px={16} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
        <Nodo n={C} titulo="clasificar" sub="usa el LLM" px={20} pxSub={14} familia="Inter" />
        <Nodo n={Es} titulo="escalar" sub="una persona revisa" px={20} pxSub={14} familia="Inter" />
        <Nodo n={Inv} titulo="investigar" sub="paso agente: model ⇄ tools" px={21} pxSub={14} familia="Inter" clase="acento nodo-encendido" />
        <Nodo n={R} titulo="responder" sub="usa el LLM" px={20} pxSub={14} familia="Inter" />
        <Nodo n={F} titulo="END" px={16} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
      </svg>
      <div className="gp-notas">
        <div className="tarjeta acento-2"><b>Flujo</b><span>Clasificar, la ruta y responder. Sus pasos son fijos.</span></div>
        <div className="tarjeta acento"><b>Agente</b><span>Investigar. Un fallo nuevo puede pedir varias búsquedas.</span></div>
        <div className="tarjeta alerta"><b>Condición de parada</b><span>Investigar termina al responder, o a las 3 llamadas al modelo.</span></div>
      </div>
      <div className="fila-marcas gp-pie">
        <p className="pie-programa">Supuesto del ejemplo: los fallos nuevos piden varias búsquedas en los problemas conocidos.</p>
        <Ilustrativo texto="Ejemplo ilustrativo" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- las pruebas de la capa 3 */
const PIE_PRUEBAS3 = [
  'Las pruebas de la capa 3 se arman como una cuadrícula. Cada clic agrega una fila.',
  'Fila 1. Cada nodo, solo y con entradas fijas: ¿entrega la salida esperada?',
  'Fila 2. La ruta esperada en los casos del grupo: ¿el grafo siguió el camino previsto?',
  'Fila 3. La condición de parada: termina con una respuesta, o el límite lo detiene.',
  'Fila 4. Un caso que no necesita herramientas: responde sin llamarlas.',
  'Fila 5. Cada prueba queda en la tabla de resultados, con las columnas del Anexo J.7.',
];
const NODOS_EJEMPLO = [
  { rotulo: 'clasificar', pasa: true },
  { rotulo: 'investigar', pasa: true },
  { rotulo: 'responder', pasa: true },
  { rotulo: 'escalar', pasa: true },
];
const RUTAS = [true, true, true, false, true, true, true, true, true, true];
const PARADA = [
  { rotulo: 'Termina', pasa: true },
  { rotulo: 'Bucle grabado', pasa: true },
];
const COLUMNAS3 = ['forma', 'caso_id', 'etapa', 'tipo_prueba', 'esperado', 'obtenido', 'resultado', 'pasos', 'llamadas_herramientas', 'tokens_entrada', 'tokens_salida', 'costo_usd', 'latencia_s'];

function Celdas({ patron, encendidas, rotulos }) {
  return (
    <div className={`celdas2 ${rotulos ? 'rotuladas' : ''}`}>
      {patron.map((ok, i) => (
        <span key={i} className={`celda2 ${encendidas ? (ok ? 'pasa' : 'falla') : ''}`} style={{ transitionDelay: `${i * 0.06}s` }}>
          <small>{rotulos ? rotulos[i] : `C${String(i + 1).padStart(2, '0')}`}</small>
          <b>{encendidas ? (ok ? '✓' : '✗') : ''}</b>
        </span>
      ))}
    </div>
  );
}

function FilaPrueba({ activa, titulo, sub, children }) {
  return (
    <div className={`fila-prueba2 ${activa ? 'activa' : ''}`}>
      <span className="rotulo-prueba2">
        <b>{titulo}</b>
        <small>{sub}</small>
      </span>
      {children}
    </div>
  );
}

export function PruebasCapa3({ paso = 0, final }) {
  useFuentes();
  const p = final ? 5 : paso;
  return (
    <div className="programa-cuerpo">
      <div className="pruebas-capa2 pruebas-capa3">
        <FilaPrueba activa={p >= 1} titulo="Cada nodo" sub="con entradas fijas">
          <Celdas patron={NODOS_EJEMPLO.map((n) => n.pasa)} encendidas={p >= 1} rotulos={NODOS_EJEMPLO.map((n) => n.rotulo)} />
        </FilaPrueba>
        <FilaPrueba activa={p >= 2} titulo="La ruta esperada" sub="en los casos del grupo">
          <Celdas patron={RUTAS} encendidas={p >= 2} />
        </FilaPrueba>
        <FilaPrueba activa={p >= 3} titulo="La condición de parada" sub="y el límite de pasos">
          <Celdas patron={PARADA.map((x) => x.pasa)} encendidas={p >= 3} rotulos={PARADA.map((x) => x.rotulo)} />
        </FilaPrueba>
        <FilaPrueba activa={p >= 4} titulo="Sin herramientas" sub="un caso que no las necesita">
          <Celdas patron={[true]} encendidas={p >= 4} rotulos={['Responde sin llamarlas']} />
        </FilaPrueba>
        <div className={`fila-j7 ${ver(p >= 5)}`}>
          <b>Tabla de resultados</b>
          <div>
            {COLUMNAS3.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_PRUEBAS3} paso={p} />
        <Ilustrativo texto="Resultados ilustrativos" />
      </div>
    </div>
  );
}
