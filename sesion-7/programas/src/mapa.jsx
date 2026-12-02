/* El mapa de la sesión 7: el agente completo.
   Un pedido entra, pasa por el filtro de entrada y por un enrutador, y llega a un supervisor con sus subagentes
   y sus herramientas. Antes de escribir, una persona aprueba. La respuesta pasa por el filtro de salida.
   Alrededor del agente, el contexto y la memoria de la sesión 6. Arriba, los dos puntos por donde entra
   contenido no confiable: los documentos y los resultados de las herramientas.
   - MapaSesion: el mapa grande. Modo '71' ilumina el enrutador y los subagentes; '72', los filtros, la
     aprobación humana y el contenido no confiable; 'sintesis71' y 'sintesis72' lo encienden todo.
   - Minimapa: la versión pequeña que va al inicio de cada parte. */
import { useFuentes, useIdSvg, Pie, suave } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, pxQueCabe } from './grafo.jsx';

const N = {
  pedido: nodo(62, 222, 104, 54, 'pildora'),
  filtroE: nodo(196, 222, 128, 74),
  enrutador: nodo(342, 222, 140, 112, 'rombo'),
  supervisor: nodo(598, 160, 176, 60),
  sub1: nodo(522, 262, 128, 46),
  sub2: nodo(674, 262, 128, 46),
  herramientas: nodo(598, 345, 214, 44),
  aprobacion: nodo(868, 222, 138, 74),
  filtroS: nodo(1012, 222, 122, 74),
  respuesta: nodo(1136, 222, 100, 54, 'pildora'),
  documentos: nodo(520, 34, 150, 38, 'pildora'),
  resultados: nodo(708, 34, 214, 38, 'pildora'),
};
const MARCO = { x: 424, y: 86, w: 348, h: 290 };

/* Qué se ilumina en cada modo. */
const ENCENDIDOS = {
  71: ['enrutador', 'supervisor', 'sub1', 'sub2'],
  72: ['filtroE', 'aprobacion', 'filtroS', 'documentos', 'resultados'],
};
const TODOS = ['filtroE', 'enrutador', 'supervisor', 'sub1', 'sub2', 'herramientas', 'aprobacion', 'filtroS', 'documentos', 'resultados', 'contexto'];

/* Un punto de entrada de contenido no confiable: una pastilla con su aviso. */
function NoConfiable({ n, texto, on, apagado, idPunta }) {
  const destino = { x: n.x, y: MARCO.y, w: 0, h: 0, forma: 'punto' };
  return (
    <g className={apagado ? 'nodo-apagado' : ''} style={{ transition: 'opacity .45s ease' }}>
      <Flecha de={n} a={destino} idPunta={idPunta} clase={on ? 'flecha-alerta' : ''} />
      <g className={`nodo ${on ? 'alerta nodo-encendido' : ''}`}>
        <rect x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx={n.h / 2}
          fill={on ? 'var(--alerta-suave)' : 'var(--fondo-alto)'} stroke={on ? 'var(--alerta)' : 'var(--borde)'} strokeWidth={on ? 3 : 1.6} />
        <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="central" fontSize={pxQueCabe(`⚠ ${texto}`, 16, n.w - 24, 700)}
          fontWeight={700} fill={on ? 'var(--alerta)' : 'var(--texto-suave)'}>
          {`⚠ ${texto}`}
        </text>
      </g>
    </g>
  );
}

export function Agente({ encendidos = [], idPunta, conContexto = true }) {
  const algo = encendidos.length > 0;
  const on = (id) => encendidos.includes(id);
  const clase = (id, base = '') => `${base} ${on(id) ? 'acento nodo-encendido' : ''} ${algo && !on(id) ? 'nodo-apagado' : ''}`;
  const flecha = (a, b) => (on(a) && on(b) ? 'flecha-encendida' : '');
  const ctxOn = on('contexto');
  return (
    <g>
      {/* El contexto y la memoria de la sesión 6, alrededor del agente */}
      {conContexto ? (
        <g className={algo && !ctxOn && !on('supervisor') ? 'nodo-apagado' : ''} style={{ transition: 'opacity .45s ease' }}>
          <rect x={MARCO.x} y={MARCO.y} width={MARCO.w} height={MARCO.h} rx={22} fill={suave('var(--t3)', ctxOn ? 10 : 5)}
            stroke="var(--t3)" strokeWidth={2} strokeDasharray="9 7" />
          <text x={MARCO.x + MARCO.w / 2} y={MARCO.y + 22} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--t3)">
            Contexto y memoria · sesión 6
          </text>
        </g>
      ) : null}
      <Flecha de={N.pedido} a={N.filtroE} idPunta={idPunta} clase={flecha('filtroE', 'filtroE')} />
      <Flecha de={N.filtroE} a={N.enrutador} idPunta={idPunta} clase={flecha('filtroE', 'enrutador')} />
      <Flecha de={N.enrutador} a={N.supervisor} idPunta={idPunta} clase={flecha('enrutador', 'supervisor')} />
      <Flecha de={N.supervisor} a={N.sub1} idPunta={idPunta} clase={flecha('supervisor', 'sub1')} />
      <Flecha de={N.supervisor} a={N.sub2} idPunta={idPunta} clase={flecha('supervisor', 'sub2')} />
      <Flecha de={N.sub1} a={N.herramientas} idPunta={idPunta} />
      <Flecha de={N.sub2} a={N.herramientas} idPunta={idPunta} />
      <Flecha de={N.supervisor} a={N.aprobacion} idPunta={idPunta} clase={flecha('aprobacion', 'aprobacion')} />
      <Flecha de={N.aprobacion} a={N.filtroS} idPunta={idPunta} clase={flecha('aprobacion', 'filtroS')} />
      <Flecha de={N.filtroS} a={N.respuesta} idPunta={idPunta} clase={flecha('filtroS', 'filtroS')} />
      <Nodo n={N.pedido} titulo="Pedido" px={19} />
      <Nodo n={N.filtroE} titulo={['Filtro de', 'entrada']} px={18} clase={clase('filtroE')} />
      <Nodo n={N.enrutador} titulo="Enrutador" px={18} clase={clase('enrutador')} />
      <Nodo n={N.supervisor} titulo="Supervisor" sub="o un solo agente" px={21} pxSub={13} clase={clase('supervisor')} />
      <Nodo n={N.sub1} titulo="Subagente" px={17} clase={clase('sub1')} />
      <Nodo n={N.sub2} titulo="Subagente" px={17} clase={clase('sub2')} />
      <Nodo n={N.herramientas} titulo="Herramientas" sub="de lectura y de escritura" px={17} pxSub={12} clase={clase('herramientas')} />
      <Nodo n={N.aprobacion} titulo={['Aprobación', 'humana']} px={18} clase={clase('aprobacion')} />
      <Nodo n={N.filtroS} titulo={['Filtro de', 'salida']} px={18} clase={clase('filtroS')} />
      <Nodo n={N.respuesta} titulo="Respuesta" px={17} />
      <NoConfiable n={N.documentos} texto="Documentos" on={on('documentos')} apagado={algo && !on('documentos')} idPunta={idPunta} />
      <NoConfiable n={N.resultados} texto="Resultados de herramientas" on={on('resultados')} apagado={algo && !on('resultados')} idPunta={idPunta} />
    </g>
  );
}

const PIE_MAPA = {
  71: [
    'El agente completo: filtros, un enrutador, un supervisor con subagentes, una aprobación y la respuesta.',
    'Hoy: el enrutador y los subagentes. Cuándo conviene un solo agente, y cuándo varios.',
  ],
  72: [
    'El mismo mapa del bloque 7.1. Ahora miramos sus controles y sus puntos débiles.',
    'Hoy: los filtros, la aprobación humana y los puntos por donde entra contenido no confiable.',
  ],
  sintesis71: ['Un enrutador reparte. Un supervisor delega en subagentes, cada uno con su contexto. Cada pieza suma tokens y fallas.'],
  sintesis72: ['El agente completo: cada pieza de las seis capas, con sus filtros, su aprobación y sus puntos débiles.'],
};

export function MapaSesion({ paso = 0, final, modo = '71' }) {
  useFuentes();
  const idP = useIdSvg('punta-mapa');
  const sintesis = modo.startsWith('sintesis');
  const p = final ? 1 : paso;
  let encendidos = [];
  if (sintesis) encendidos = TODOS;
  else if (p >= 1) encendidos = ENCENDIDOS[modo] || [];
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1200 392" role="img"
        aria-label="El agente completo: el pedido pasa por el filtro de entrada y el enrutador, llega al supervisor con sus subagentes y herramientas, pasa por la aprobación humana y por el filtro de salida, y sale la respuesta. Alrededor, el contexto y la memoria. Arriba, los documentos y los resultados de herramientas, que pueden traer contenido no confiable.">
        <defs>
          <Punta id={idP} />
        </defs>
        <Agente encendidos={encendidos} idPunta={idP} />
      </svg>
      <Pie textos={PIE_MAPA[modo] || PIE_MAPA[71]} paso={sintesis ? 0 : p} />
    </div>
  );
}

/* ---------------------------------------------------------------- el minimapa */
export const MINI = [
  { id: 'filtro-entrada', corto: 'Filtro de entrada' },
  { id: 'enrutador', corto: 'Enrutador' },
  { id: 'subagentes', corto: 'Subagentes' },
  { id: 'herramientas', corto: 'Herramientas' },
  { id: 'aprobacion', corto: 'Aprobación' },
  { id: 'filtro-salida', corto: 'Filtro de salida' },
  { id: 'no-confiable', corto: '⚠ No confiable', alerta: true },
];

export function Minimapa({ resaltar = '' }) {
  useFuentes();
  const activos = resaltar.split(',').map((s) => s.trim()).filter(Boolean);
  const gap = 10;
  const w = (1200 - gap * (MINI.length - 1) - 4) / MINI.length;
  const y0 = 10;
  const h = 56;
  return (
    <svg className="diagrama minimapa" viewBox="0 0 1200 76" role="img" aria-label={`Mapa de la sesión. Esta parte: ${activos.join(', ')}`}>
      {MINI.map((n, i) => {
        const on = activos.includes(n.id);
        const c = n.alerta ? 'var(--alerta)' : 'var(--acento)';
        const x = 2 + i * (w + gap);
        const px = Math.min(22, pxQueCabe(n.corto, 22, w - 16, 700, 'Space Grotesk'));
        return (
          <g key={n.id} className={on ? 'mini-activo' : 'mini-apagado'}>
            <rect x={x} y={y0} width={w} height={h} rx={14} fill={suave(c, on ? 26 : 8)} stroke={c} strokeWidth={on ? 3 : 1.4} />
            <text x={x + w / 2} y={y0 + h / 2} textAnchor="middle" dominantBaseline="central" fontSize={px} className="t-titulo"
              style={n.alerta && on ? { fill: 'var(--alerta)' } : undefined}>
              {n.corto}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
