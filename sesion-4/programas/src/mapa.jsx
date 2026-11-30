/* El mapa de la sesión 4: el ciclo de un agente, dibujado como grafo.
   - MapaSesion: el mapa grande que abre cada bloque.
     modo '41' ilumina el ciclo y la condición de parada;
     modo '42' pone el mapa al lado de un flujo e ilumina quién decide la ruta;
     modo 'sintesis' muestra el ciclo completo.
   - Minimapa: la versión pequeña que va al inicio de cada parte, con la pieza de esa parte iluminada. */
import { ancho, useFuentes, useIdSvg, Particulas, Pie } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, caminoFlecha } from './grafo.jsx';

/* ---------------------------------------------------------------- el ciclo del agente */
export function CicloAgente({ x0 = 0, y0 = 0, escala = 1, encendidos = [], idPunta, quieto, particulas = true, decide }) {
  const s = escala;
  const N = {
    pedido: nodo(x0 + 92 * s, y0 + 110 * s, 150 * s, 62 * s, 'pildora'),
    modelo: nodo(x0 + 330 * s, y0 + 110 * s, 170 * s, 84 * s),
    decision: nodo(x0 + 600 * s, y0 + 110 * s, 230 * s, 128 * s, 'rombo'),
    herramientas: nodo(x0 + 600 * s, y0 + 282 * s, 210 * s, 76 * s),
    respuesta: nodo(x0 + 900 * s, y0 + 110 * s, 220 * s, 70 * s, 'pildora'),
  };
  const on = (id) => encendidos.includes(id);
  const cls = (id) => (encendidos.length === 0 ? '' : on(id) ? 'acento nodo-encendido' : 'nodo-apagado');
  const vuelta = caminoFlecha(N.herramientas, N.modelo, -70 * s);
  return (
    <g>
      <Flecha de={N.pedido} a={N.modelo} idPunta={idPunta} />
      <Flecha de={N.modelo} a={N.decision} idPunta={idPunta} clase={on('ciclo') ? 'flecha-encendida' : ''} />
      <Flecha de={N.decision} a={N.respuesta} rotulo="no" idPunta={idPunta} pxRotulo={15 * s} clase={on('parada') ? 'flecha-encendida' : ''} />
      <Flecha de={N.decision} a={N.herramientas} rotulo="sí" idPunta={idPunta} pxRotulo={15 * s} clase={on('ciclo') ? 'flecha-encendida' : ''} />
      <Flecha de={N.herramientas} a={N.modelo} curva={-70 * s} rotulo="resultado" idPunta={idPunta} pxRotulo={15 * s}
        clase={on('ciclo') ? 'flecha-encendida' : ''} />
      {particulas && on('ciclo') ? <Particulas d={vuelta.d} n={2} c="var(--acento)" dur={3.2} r={5 * s} quieto={quieto} /> : null}
      <Nodo n={N.pedido} titulo="Pedido" px={21 * s} clase={cls('pedido')} />
      <Nodo n={N.modelo} titulo="Modelo" sub="decide el paso" px={23 * s} pxSub={14 * s} clase={cls('modelo')} />
      <Nodo n={N.decision} titulo={['¿Pidió una', 'herramienta?']} px={19 * s} clase={cls('decision')} />
      <Nodo n={N.herramientas} titulo="Herramientas" sub="el programa las corre" px={21 * s} pxSub={14 * s} clase={cls('herramientas')} />
      <Nodo n={N.respuesta} titulo="Respuesta final" px={20 * s} clase={cls('respuesta')} />
      {decide ? <Chip x={N.decision.x} y={N.decision.y - 92 * s} texto={decide} px={15 * s} clase="chip-acento" /> : null}
      <Chip x={N.modelo.x - 10 * s} y={y0 + 282 * s} texto="Pasos: 1, 2, 3… hasta el límite" px={14 * s} clase={on('limite') ? 'chip-acento' : 'chip-tenue'} />
    </g>
  );
}

/* Un flujo pequeño: el código decide la ruta. Se usa en el modo '42'. */
function FlujoPequeno({ x0, y0, s, idPunta, encendido }) {
  const N = {
    reporte: nodo(x0 + 70 * s, y0 + 110 * s, 120 * s, 58 * s, 'pildora'),
    clasificar: nodo(x0 + 250 * s, y0 + 110 * s, 150 * s, 70 * s),
    buscar: nodo(x0 + 460 * s, y0 + 50 * s, 140 * s, 62 * s),
    responder: nodo(x0 + 460 * s, y0 + 190 * s, 150 * s, 62 * s),
  };
  return (
    <g>
      <Flecha de={N.reporte} a={N.clasificar} idPunta={idPunta} />
      <Flecha de={N.clasificar} a={N.buscar} idPunta={idPunta} punteada clase={encendido ? 'flecha-encendida-2' : ''} />
      <Flecha de={N.clasificar} a={N.responder} idPunta={idPunta} punteada clase={encendido ? 'flecha-encendida-2' : ''} />
      <Flecha de={N.buscar} a={N.responder} idPunta={idPunta} />
      <Nodo n={N.reporte} titulo="Reporte" px={18 * s} />
      <Nodo n={N.clasificar} titulo="Clasificar" px={19 * s} clase={encendido ? 'acento-2 nodo-encendido' : ''} />
      <Nodo n={N.buscar} titulo="Buscar" px={18 * s} />
      <Nodo n={N.responder} titulo="Responder" px={18 * s} />
      {encendido ? <Chip x={N.clasificar.x} y={N.clasificar.y + 66 * s} texto="decide el código" px={14 * s} clase="chip-acento-2" /> : null}
    </g>
  );
}

const PIE_MAPA = {
  41: [
    'El ciclo de un agente: el modelo decide cada paso, y las herramientas le devuelven un resultado.',
    'Este bloque trata el ciclo: qué percibe el modelo, qué decide y cuándo se detiene.',
  ],
  42: [
    'El mismo ciclo del bloque 4.1, al lado de un flujo. En los dos hay rutas.',
    'Este bloque pregunta quién decide la ruta: el modelo, en el agente, o el código, en el flujo.',
  ],
  sintesis: ['El ciclo completo: el modelo decide, las herramientas actúan y un límite lo protege.'],
  sintesis42: ['Un agente y un flujo son grafos. Los separa quién decide la ruta: el modelo o el código.'],
};

export function MapaSesion({ paso = 0, final, quieto, modo = '41', completo = false }) {
  useFuentes();
  const idP = useIdSvg('punta-mapa');
  const p = final || completo ? 1 : paso;
  if (modo === '42') {
    return (
      <div className="programa-cuerpo">
        <svg className="diagrama mapa-sesion" viewBox="0 0 1160 330" role="img" aria-label="El ciclo de un agente al lado de un flujo">
          <defs>
            <Punta id={idP} />
          </defs>
          <text x={300} y={18} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} className="t-acento">Agente</text>
          <text x={900} y={18} textAnchor="middle" dominantBaseline="central" fontSize={18} fontWeight={700} className="t-acento-2">Flujo</text>
          <CicloAgente x0={0} y0={24} escala={0.62} encendidos={p >= 1 ? ['decision'] : []} idPunta={idP} quieto={quieto} particulas={false}
            decide={p >= 1 ? 'decide el modelo' : null} />
          <line x1={640} y1={40} x2={640} y2={310} className="separador" />
          <FlujoPequeno x0={680} y0={60} s={0.95} idPunta={idP} encendido={p >= 1} />
        </svg>
        <Pie textos={completo ? PIE_MAPA.sintesis42 : PIE_MAPA[42]} paso={completo ? 0 : p} />
      </div>
    );
  }
  const encendidos = modo === 'sintesis' ? ['pedido', 'modelo', 'decision', 'herramientas', 'respuesta', 'ciclo', 'parada', 'limite']
    : p >= 1 ? ['modelo', 'decision', 'herramientas', 'respuesta', 'ciclo', 'parada', 'limite'] : [];
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1060 350" role="img" aria-label="El ciclo de un agente: pedido, modelo, decisión, herramientas y respuesta final">
        <defs>
          <Punta id={idP} />
        </defs>
        <CicloAgente x0={20} y0={0} escala={1} encendidos={encendidos} idPunta={idP} quieto={quieto} />
      </svg>
      <Pie textos={PIE_MAPA[modo === 'sintesis' ? 'sintesis' : 41]} paso={modo === 'sintesis' ? 0 : p} />
    </div>
  );
}

/* ---------------------------------------------------------------- el minimapa */
export const MINI = [
  { id: 'pedido', corto: 'Pedido' },
  { id: 'modelo', corto: 'Modelo' },
  { id: 'decision', corto: '¿Herramienta?' },
  { id: 'herramientas', corto: 'Herramientas' },
  { id: 'respuesta', corto: 'Respuesta' },
  { id: 'limite', corto: 'Límite' },
];

export function Minimapa({ resaltar = '' }) {
  useFuentes();
  const idM = useIdSvg('punta-mini');
  const activos = resaltar.split(',').map((s) => s.trim()).filter(Boolean);
  const gap = 16;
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
        const px = Math.min(26, (26 * (w - 18)) / Math.max(1, ancho(n.corto, 26, 700, 'Space Grotesk')));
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
