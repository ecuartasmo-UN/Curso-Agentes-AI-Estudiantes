/* El mapa de la sesión 5: el camino de una llamada a una herramienta.
   pedido → modelo → propuesta (nombre y argumentos) → ¿está permitida? → herramienta (local o remota)
   → resultado o error → modelo → respuesta. Es el nodo tools de la sesión 4, abierto por dentro.
   - AbrirTools: el ciclo de la sesión 4 se acerca a su nodo tools, que se abre en el mapa de hoy.
   - MapaSesion: el mapa grande. Modo '51' ilumina la propuesta, la definición y el resultado.
     Modo '52' ilumina la conexión por MCP y la puerta de los permisos. Modo 'sintesis' lo enciende todo.
   - Minimapa: la versión pequeña que va al inicio de cada parte. */
import { ancho, useFuentes, useIdSvg, Particulas, Pie } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, caminoFlecha } from './grafo.jsx';

/* ---------------------------------------------------------------- el ciclo de la sesión 4 */
function CicloS4({ x0 = 0, y0 = 0, s = 1, idPunta, resaltarTools }) {
  const N = {
    pedido: nodo(x0 + 92 * s, y0 + 110 * s, 150 * s, 62 * s, 'pildora'),
    modelo: nodo(x0 + 330 * s, y0 + 110 * s, 170 * s, 84 * s),
    decision: nodo(x0 + 600 * s, y0 + 110 * s, 230 * s, 128 * s, 'rombo'),
    herramientas: nodo(x0 + 600 * s, y0 + 282 * s, 210 * s, 76 * s),
    respuesta: nodo(x0 + 900 * s, y0 + 110 * s, 220 * s, 70 * s, 'pildora'),
  };
  return (
    <g>
      <Flecha de={N.pedido} a={N.modelo} idPunta={idPunta} />
      <Flecha de={N.modelo} a={N.decision} idPunta={idPunta} />
      <Flecha de={N.decision} a={N.respuesta} rotulo="no" idPunta={idPunta} pxRotulo={15 * s} />
      <Flecha de={N.decision} a={N.herramientas} rotulo="sí" idPunta={idPunta} pxRotulo={15 * s} />
      <Flecha de={N.herramientas} a={N.modelo} curva={-70 * s} rotulo="resultado" idPunta={idPunta} pxRotulo={15 * s} />
      <Nodo n={N.pedido} titulo="Pedido" px={21 * s} />
      <Nodo n={N.modelo} titulo="Modelo" sub="decide el paso" px={23 * s} pxSub={14 * s} />
      <Nodo n={N.decision} titulo={['¿Pidió una', 'herramienta?']} px={19 * s} />
      <Nodo n={N.herramientas} titulo="tools" sub="corre las herramientas" px={22 * s} pxSub={14 * s}
        clase={resaltarTools ? 'acento nodo-encendido' : ''} />
      <Nodo n={N.respuesta} titulo="Respuesta final" px={20 * s} />
    </g>
  );
}

/* ---------------------------------------------------------------- el mapa de la sesión 5 */
export const NODOS_MAPA = {
  pedido: nodo(85, 80, 130, 58, 'pildora'),
  modelo: nodo(275, 80, 150, 72),
  propuesta: nodo(500, 80, 200, 82),
  permitida: nodo(748, 80, 196, 124, 'rombo'),
  herramienta: nodo(1012, 92, 236, 156),
  resultado: nodo(748, 290, 236, 70),
  respuesta: nodo(275, 290, 190, 60, 'pildora'),
};

export function CaminoLlamada({ encendidos = [], idPunta, quieto, particulas = true }) {
  const N = NODOS_MAPA;
  const on = (id) => encendidos.includes(id);
  const cls = (id) => (encendidos.length === 0 ? '' : on(id) ? 'acento nodo-encendido' : 'nodo-apagado');
  const clsChip = (id) => (encendidos.length === 0 ? '' : on(id) ? 'chip-acento' : 'chip-tenue');
  const vuelta = caminoFlecha(N.resultado, N.modelo, 0);
  const H = N.herramienta;
  const anchoChip = H.w - 34;
  const chip = (id, y, texto) => (
    <g className={`chip ${clsChip(id)}`}>
      <rect x={H.x - anchoChip / 2} y={y - 19} width={anchoChip} height={38} rx={19} />
      <text x={H.x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700}>
        {texto}
      </text>
    </g>
  );
  return (
    <g>
      <Flecha de={N.pedido} a={N.modelo} idPunta={idPunta} />
      <Flecha de={N.modelo} a={N.propuesta} idPunta={idPunta} clase={on('propuesta') ? 'flecha-encendida' : ''} />
      <Flecha de={N.propuesta} a={N.permitida} idPunta={idPunta} clase={on('permitida') ? 'flecha-encendida-2' : ''} />
      <Flecha de={N.permitida} a={N.herramienta} rotulo="sí" idPunta={idPunta} clase={on('permitida') ? 'flecha-encendida-2' : ''} />
      <Flecha de={N.permitida} a={N.resultado} rotulo="no: lo informa" idPunta={idPunta} clase={on('permitida') ? 'flecha-encendida-2' : ''} />
      <Flecha de={N.herramienta} a={N.resultado} idPunta={idPunta} clase={on('resultado') ? 'flecha-encendida' : ''} />
      <Flecha de={N.resultado} a={N.modelo} rotulo="mensaje de herramienta" idPunta={idPunta} clase={on('resultado') ? 'flecha-encendida' : ''} />
      <Flecha de={N.modelo} a={N.respuesta} rotulo="sin más llamadas" idPunta={idPunta} />
      {particulas && on('resultado') ? <Particulas d={vuelta.d} n={2} c="var(--acento)" dur={3.4} r={5} quieto={quieto} /> : null}
      <Nodo n={N.pedido} titulo="Pedido" px={21} clase={cls('pedido')} />
      <Nodo n={N.modelo} titulo="Modelo" sub="decide" px={23} pxSub={14} clase={cls('modelo')} />
      <Nodo n={N.propuesta} titulo="Propuesta" sub="nombre y argumentos" px={22} pxSub={15} clase={cls('propuesta')} />
      <Nodo n={N.permitida} titulo={['¿Está', 'permitida?']} px={19} clase={`${cls('permitida')} ${on('permitida') ? 'acento-2' : ''}`} />
      <g className={`nodo ${encendidos.length === 0 ? '' : on('herramienta') || on('local') || on('remota') ? 'acento' : 'nodo-apagado'}`}>
        <rect x={H.x - H.w / 2} y={H.y - H.h / 2} width={H.w} height={H.h} rx={14} />
        <text x={H.x} y={H.y - 50} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} className="t-titulo"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          Herramienta
        </text>
      </g>
      {chip('local', H.y - 4, 'local · @tool')}
      {chip('remota', H.y + 44, 'remota · MCP')}
      <Nodo n={N.resultado} titulo="Resultado o error" px={20} clase={cls('resultado')} />
      <Nodo n={N.respuesta} titulo="Respuesta" px={21} clase={cls('respuesta')} />
    </g>
  );
}

const PIE_MAPA = {
  51: [
    'El camino de una llamada: el modelo propone, el programa revisa y ejecuta, y el resultado vuelve al modelo.',
    'Este bloque trata la propuesta, la definición de una herramienta local con @tool y su resultado, o su error.',
  ],
  52: [
    'El mismo camino del bloque 5.1. La herramienta puede vivir en tu programa o en otro sistema.',
    'Este bloque trata la herramienta remota, conectada por MCP, y la puerta de los permisos.',
  ],
  sintesis: ['El camino completo: propuesta, permiso, herramienta local o remota, y resultado o error.'],
};

export function MapaSesion({ paso = 0, final, quieto, modo = '51' }) {
  useFuentes();
  const idP = useIdSvg('punta-mapa');
  const p = final ? 1 : paso;
  let encendidos = [];
  if (modo === 'sintesis') encendidos = ['pedido', 'modelo', 'propuesta', 'permitida', 'herramienta', 'local', 'remota', 'resultado', 'respuesta'];
  else if (p >= 1 && modo === '51') encendidos = ['propuesta', 'herramienta', 'local', 'resultado'];
  else if (p >= 1 && modo === '52') encendidos = ['permitida', 'remota'];
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1160 340" role="img"
        aria-label="El camino de una llamada a una herramienta: pedido, modelo, propuesta, permiso, herramienta local o remota, resultado o error y respuesta">
        <defs>
          <Punta id={idP} />
        </defs>
        <CaminoLlamada encendidos={encendidos} idPunta={idP} quieto={quieto} />
      </svg>
      <Pie textos={PIE_MAPA[modo] || PIE_MAPA[51]} paso={modo === 'sintesis' ? 0 : p} />
    </div>
  );
}

/* ---------------------------------------------------------------- apertura: el nodo tools se abre */
const PIE_ABRIR = [
  'En la sesión 4, el ciclo de un agente tenía un nodo tools: allí corren las herramientas que pide el modelo.',
  'Hoy abrimos ese nodo. Adentro está el camino de una llamada: la propuesta, el permiso, la herramienta y su resultado.',
];

export function AbrirTools({ paso = 0, final, quieto }) {
  useFuentes();
  const idP = useIdSvg('punta-abrir');
  const p = final ? 1 : paso;
  const origen = '660px 282px'; // el centro del nodo tools en el ciclo de la sesión 4
  const transicion = quieto ? 'none' : 'transform 1.1s cubic-bezier(.4, 0, .2, 1), opacity .9s ease';
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1160 360" role="img"
        aria-label={p >= 1 ? 'El nodo tools de la sesión 4, abierto: el camino de una llamada a una herramienta' : 'El ciclo de un agente de la sesión 4, con su nodo tools'}>
        <defs>
          <Punta id={idP} />
        </defs>
        <g style={{ transformOrigin: origen, transform: p >= 1 ? 'scale(3.2)' : 'none', opacity: p >= 1 ? 0 : 1, transition: transicion }}>
          <CicloS4 x0={60} y0={0} s={1} idPunta={idP} resaltarTools />
          <Chip x={660} y={340} texto="El nodo tools de la sesión 4" px={15} clase="chip-acento" />
        </g>
        <g style={{ transformOrigin: origen, transform: p >= 1 ? 'none' : 'scale(0.18)', opacity: p >= 1 ? 1 : 0, transition: transicion }}>
          <g transform="translate(0, 10)">
            <CaminoLlamada encendidos={[]} idPunta={idP} quieto={quieto} particulas={false} />
          </g>
        </g>
      </svg>
      <Pie textos={PIE_ABRIR} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- el minimapa */
export const MINI = [
  { id: 'pedido', corto: 'Pedido' },
  { id: 'modelo', corto: 'Modelo' },
  { id: 'propuesta', corto: 'Propuesta' },
  { id: 'permitida', corto: '¿Permitida?' },
  { id: 'herramienta', corto: 'Herramienta' },
  { id: 'resultado', corto: 'Resultado' },
  { id: 'respuesta', corto: 'Respuesta' },
];

export function Minimapa({ resaltar = '' }) {
  useFuentes();
  const idM = useIdSvg('punta-mini');
  const activos = resaltar.split(',').map((s) => s.trim()).filter(Boolean);
  const gap = 14;
  const w = (1200 - gap * (MINI.length - 1)) / MINI.length;
  const y0 = 10;
  const h = 56;
  return (
    <svg className="diagrama minimapa" viewBox="0 0 1200 76" role="img" aria-label={`Mapa de la sesión. Esta parte: ${activos.join(', ')}`}>
      <defs>
        <marker id={idM} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10z" className="relleno-tenue" />
        </marker>
      </defs>
      {MINI.slice(0, -1).map((n, i) => {
        const xa = i * (w + gap) + w;
        return <path key={n.id} className="arista" d={`M${xa + 1} ${y0 + h / 2} H${xa + gap - 2}`} markerEnd={`url(#${idM})`} />;
      })}
      {MINI.map((n, i) => {
        const on = activos.includes(n.id);
        const px = Math.min(24, (24 * (w - 16)) / Math.max(1, ancho(n.corto, 24, 700, 'Space Grotesk')));
        return (
          <g key={n.id} className={`nodo ${on ? 'acento mini-activo' : 'mini-apagado'}`}>
            <rect x={i * (w + gap)} y={y0} width={w} height={h} rx={14} />
            <text x={i * (w + gap) + w / 2} y={y0 + h / 2} textAnchor="middle" dominantBaseline="central" fontSize={px} className="t-titulo">
              {n.corto}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
