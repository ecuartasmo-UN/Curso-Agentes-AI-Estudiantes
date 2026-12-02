/* El mapa de la sesión 6: el contexto de un paso.
   Una ventana con su borde, que es el límite de tokens del modelo. Adentro, por capas: las instrucciones, la
   conversación, los resultados de las herramientas, los documentos recuperados y la memoria. Alrededor, los
   controles: recortar, resumir, limitar, recuperar y recordar. Es lo que recibe el nodo model de la sesión 4.
   - AbrirModel: el ciclo de la sesión 4 se acerca a su nodo model, que se abre en la ventana de hoy.
   - MapaSesion: el mapa grande. Modo '61' ilumina la ventana y los controles para comprimir; '62', los
     documentos y la memoria; 'sintesis' lo enciende todo.
   - Minimapa: la versión pequeña que va al inicio de cada parte. */
import { useFuentes, useIdSvg, Pie, suave } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, pxQueCabe } from './grafo.jsx';

/* Las capas del mapa, de arriba abajo, con su color. */
export const CAPAS_MAPA = [
  { id: 'instrucciones', nombre: 'Instrucciones', c: 'var(--t2)' },
  { id: 'conversacion', nombre: 'Conversación', c: 'var(--t1)' },
  { id: 'resultados', nombre: 'Resultados de herramientas', c: 'var(--t4)' },
  { id: 'documentos', nombre: 'Documentos recuperados', c: 'var(--t5)' },
  { id: 'memoria', nombre: 'Memoria', c: 'var(--t3)' },
];
/* Cada control, con la capa sobre la que actúa. */
export const CONTROLES = [
  { id: 'recortar', nombre: 'Recortar', capa: 'conversacion', dy: -10 },
  { id: 'resumir', nombre: 'Resumir', capa: 'conversacion', dy: 12 },
  { id: 'limitar', nombre: 'Limitar', capa: 'resultados', dy: 0 },
  { id: 'recuperar', nombre: 'Recuperar', capa: 'documentos', dy: 0 },
  { id: 'recordar', nombre: 'Recordar', capa: 'memoria', dy: 0 },
];

const VENTANA = { x: 330, y: 14, w: 470, h: 352 };
const CAPA_X = 350;
const CAPA_W = 430;
const CAPA_H = 48;
const capaY = (i) => 66 + i * 58; // borde superior de cada capa

/* Una capa: recuadro de color con su nombre centrado. */
function Capa({ i, capa, encendida, apagada }) {
  const y = capaY(i);
  const px = pxQueCabe(capa.nombre, 22, CAPA_W - 30, 700, 'Space Grotesk');
  return (
    <g className={`capa-mapa ${apagada ? 'nodo-apagado' : ''}`} style={{ transition: 'opacity .45s ease' }}>
      <rect x={CAPA_X} y={y} width={CAPA_W} height={CAPA_H} rx={12} fill={suave(capa.c, encendida ? 34 : 16)} stroke={capa.c}
        strokeWidth={encendida ? 3.5 : 2} style={{ filter: encendida ? `drop-shadow(0 0 8px ${capa.c})` : 'none', transition: 'all .45s ease' }} />
      <text x={CAPA_X + CAPA_W / 2} y={y + CAPA_H / 2} textAnchor="middle" dominantBaseline="central" fontSize={px} className="t-titulo">
        {capa.nombre}
      </text>
    </g>
  );
}

/* La ventana con sus capas, el nodo model y, si se piden, los controles. */
export function Ventana({ encendidos = [], conControles = true, conModelo = true, idPunta, rotuloLimite = 'el borde: el límite de tokens' }) {
  const algo = encendidos.length > 0;
  const on = (id) => encendidos.includes(id);
  const modelo = nodo(1000, 190, 210, 104);
  const bordeV = nodo(VENTANA.x + VENTANA.w / 2, VENTANA.y + VENTANA.h / 2, VENTANA.w, VENTANA.h);
  return (
    <g>
      {/* La ventana: su borde es el límite de tokens */}
      <rect x={VENTANA.x} y={VENTANA.y} width={VENTANA.w} height={VENTANA.h} rx={22} fill="none"
        stroke={on('ventana') ? 'var(--acento)' : 'var(--texto-tenue)'} strokeWidth={on('ventana') ? 4 : 2.5}
        strokeDasharray={on('ventana') ? 'none' : '10 7'} style={{ transition: 'all .45s ease', filter: on('ventana') ? 'drop-shadow(0 0 10px var(--acento))' : 'none' }} />
      <text x={VENTANA.x + 22} y={VENTANA.y + 28} dominantBaseline="central" fontSize={21} className={`t-titulo ${on('ventana') ? 't-acento' : ''}`}>
        Ventana de contexto
      </text>
      <Chip x={VENTANA.x + VENTANA.w - 118} y={VENTANA.y + 28} texto={rotuloLimite} px={13} clase={on('ventana') ? 'chip-acento' : 'chip-tenue'} />
      {CAPAS_MAPA.map((c, i) => (
        <Capa key={c.id} i={i} capa={c} encendida={on(c.id)} apagada={algo && !on(c.id) && !on('ventana')} />
      ))}
      {conControles ? (
        <g>
          <text x={120} y={44} textAnchor="middle" dominantBaseline="central" fontSize={19} className="t-titulo t-suave">Controles</text>
          {CONTROLES.map((k, i) => {
            const y = 104 + i * 56;
            const n = nodo(120, y, 186, 44, 'pildora');
            const ic = CAPAS_MAPA.findIndex((c) => c.id === k.capa);
            const destino = { x: CAPA_X, y: capaY(ic) + CAPA_H / 2 + k.dy, w: 0, h: 0, forma: 'punto' };
            const encendido = on(k.id);
            return (
              <g key={k.id} className={algo && !encendido ? 'nodo-apagado' : ''} style={{ transition: 'opacity .45s ease' }}>
                <Flecha de={n} a={destino} idPunta={idPunta} clase={encendido ? 'flecha-encendida' : ''} />
                <Nodo n={n} titulo={k.nombre} px={20} clase={encendido ? 'acento nodo-encendido' : ''} />
              </g>
            );
          })}
        </g>
      ) : null}
      {conModelo ? (
        <g>
          <Flecha de={bordeV} a={modelo} idPunta={idPunta} rotulo="en cada paso" clase={on('modelo') ? 'flecha-encendida' : ''} />
          <Nodo n={modelo} titulo="model" sub="el nodo de la sesión 4" px={26} pxSub={15} clase={on('modelo') ? 'acento nodo-encendido' : 'acento'} />
        </g>
      ) : null}
    </g>
  );
}

const PIE_MAPA = {
  61: [
    'El contexto de un paso: lo que el nodo model lee antes de responder. Su borde es el límite de tokens.',
    'Hoy: la ventana, lo que la llena y tres controles para comprimir: recortar, resumir y limitar.',
  ],
  62: [
    'El mismo mapa del bloque 6.1: la ventana de un paso, sus capas y sus controles.',
    'Hoy: los documentos que se recuperan y la memoria que se recuerda entre conversaciones.',
  ],
  sintesis: ['Todo lo que entra al contexto de un paso, y los cinco controles que deciden qué entra.'],
};

export function MapaSesion({ paso = 0, final, modo = '61' }) {
  useFuentes();
  const idP = useIdSvg('punta-mapa');
  const p = final ? 1 : paso;
  let encendidos = [];
  if (modo === 'sintesis') encendidos = ['ventana', 'instrucciones', 'conversacion', 'resultados', 'documentos', 'memoria',
    'recortar', 'resumir', 'limitar', 'recuperar', 'recordar', 'modelo'];
  else if (p >= 1 && modo === '61') encendidos = ['ventana', 'conversacion', 'resultados', 'recortar', 'resumir', 'limitar'];
  else if (p >= 1 && modo === '62') encendidos = ['documentos', 'memoria', 'recuperar', 'recordar'];
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1160 380" role="img"
        aria-label="El contexto de un paso: una ventana con instrucciones, conversación, resultados de herramientas, documentos recuperados y memoria. Alrededor, los controles recortar, resumir, limitar, recuperar y recordar. Todo va al nodo model.">
        <defs>
          <Punta id={idP} />
        </defs>
        <Ventana encendidos={encendidos} idPunta={idP} />
      </svg>
      <Pie textos={PIE_MAPA[modo] || PIE_MAPA[61]} paso={modo === 'sintesis' ? 0 : p} />
    </div>
  );
}

/* ---------------------------------------------------------------- apertura: el nodo model se abre */
function CicloS4({ idPunta }) {
  const N = {
    pedido: nodo(150, 110, 150, 62, 'pildora'),
    modelo: nodo(390, 110, 170, 84),
    decision: nodo(660, 110, 230, 128, 'rombo'),
    herramientas: nodo(660, 282, 210, 76),
    respuesta: nodo(960, 110, 220, 70, 'pildora'),
  };
  return (
    <g>
      <Flecha de={N.pedido} a={N.modelo} idPunta={idPunta} />
      <Flecha de={N.modelo} a={N.decision} idPunta={idPunta} />
      <Flecha de={N.decision} a={N.respuesta} rotulo="no" idPunta={idPunta} />
      <Flecha de={N.decision} a={N.herramientas} rotulo="sí" idPunta={idPunta} />
      <Flecha de={N.herramientas} a={N.modelo} curva={-70} rotulo="resultado" idPunta={idPunta} />
      <Nodo n={N.pedido} titulo="Pedido" px={21} />
      <Nodo n={N.modelo} titulo="model" sub="decide el paso" px={24} pxSub={14} clase="acento nodo-encendido" />
      <Nodo n={N.decision} titulo={['¿Pidió una', 'herramienta?']} px={19} />
      <Nodo n={N.herramientas} titulo="tools" sub="corre las herramientas" px={22} pxSub={14} />
      <Nodo n={N.respuesta} titulo="Respuesta final" px={20} />
    </g>
  );
}

const PIE_ABRIR = [
  'En la sesión 4, el ciclo de un agente tenía un nodo model: allí el modelo decide cada paso.',
  'Hoy abrimos ese nodo. En cada paso, el modelo lee una ventana: instrucciones, conversación, resultados, documentos y memoria.',
];

export function AbrirModel({ paso = 0, final, quieto }) {
  useFuentes();
  const idP = useIdSvg('punta-abrir');
  const p = final ? 1 : paso;
  const origen = '390px 110px'; // el centro del nodo model en el ciclo de la sesión 4
  const transicion = quieto ? 'none' : 'transform 1.1s cubic-bezier(.4, 0, .2, 1), opacity .9s ease';
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama mapa-sesion" viewBox="0 0 1160 380" role="img"
        aria-label={p >= 1 ? 'El nodo model de la sesión 4, abierto: la ventana de contexto de un paso' : 'El ciclo de un agente de la sesión 4, con su nodo model'}>
        <defs>
          <Punta id={idP} />
        </defs>
        <g style={{ transformOrigin: origen, transform: p >= 1 ? 'scale(3.4)' : 'none', opacity: p >= 1 ? 0 : 1, transition: transicion }}>
          <CicloS4 idPunta={idP} />
          <Chip x={390} y={198} texto="El nodo model de la sesión 4" px={15} clase="chip-acento" />
        </g>
        <g style={{ transformOrigin: origen, transform: p >= 1 ? 'none' : 'scale(0.16)', opacity: p >= 1 ? 1 : 0, transition: transicion }}>
          <Ventana encendidos={[]} conControles={false} idPunta={idP} />
        </g>
      </svg>
      <Pie textos={PIE_ABRIR} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- el minimapa */
export const MINI = [
  { id: 'instrucciones', corto: 'Instrucciones', c: 'var(--t2)' },
  { id: 'conversacion', corto: 'Conversación', c: 'var(--t1)' },
  { id: 'resultados', corto: 'Resultados', c: 'var(--t4)' },
  { id: 'documentos', corto: 'Documentos', c: 'var(--t5)' },
  { id: 'memoria', corto: 'Memoria', c: 'var(--t3)' },
  { id: 'controles', corto: 'Controles', c: 'var(--acento)' },
];

export function Minimapa({ resaltar = '' }) {
  useFuentes();
  const activos = resaltar.split(',').map((s) => s.trim()).filter(Boolean);
  const gap = 14;
  const separacion = 30;
  const w = (1200 - gap * 4 - separacion - 12) / MINI.length;
  const y0 = 10;
  const h = 56;
  const xDe = (i) => 6 + i * (w + gap) + (i === 5 ? separacion - gap : 0);
  const ventanaOn = activos.includes('ventana');
  return (
    <svg className="diagrama minimapa" viewBox="0 0 1200 76" role="img" aria-label={`Mapa de la sesión. Esta parte: ${activos.join(', ')}`}>
      <rect x={1} y={y0 - 7} width={xDe(4) + w + 4} height={h + 14} rx={18} fill="none"
        stroke={ventanaOn ? 'var(--acento)' : 'var(--texto-tenue)'} strokeWidth={ventanaOn ? 3.5 : 2} strokeDasharray={ventanaOn ? 'none' : '8 6'}
        className={ventanaOn ? '' : 'mini-apagado'} />
      {MINI.map((n, i) => {
        const on = activos.includes(n.id) || (ventanaOn && i < 5);
        const px = Math.min(24, pxQueCabe(n.corto, 24, w - 18, 700, 'Space Grotesk'));
        return (
          <g key={n.id} className={on ? 'mini-activo' : 'mini-apagado'}>
            <rect x={xDe(i)} y={y0} width={w} height={h} rx={14} fill={suave(n.c, on ? 30 : 12)} stroke={n.c} strokeWidth={on ? 3 : 1.6} />
            <text x={xDe(i) + w / 2} y={y0 + h / 2} textAnchor="middle" dominantBaseline="central" fontSize={px} className="t-titulo">
              {n.corto}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
