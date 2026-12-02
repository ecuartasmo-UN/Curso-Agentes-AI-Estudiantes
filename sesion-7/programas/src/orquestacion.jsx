/* Los programas del bloque 7.1: patrones de orquestación.
   - CincoPatrones: cada clic dibuja un patrón de Anthropic (2024) como grafo, y un pedido de FotoNube lo recorre.
   - SupervisorSubagentes: un pedido real pasa por un supervisor y dos subagentes; al final, los tokens de todos.
   - LaBalanza: lo que se gana y lo que se paga con varios agentes, un elemento por clic.
   - CuatroFallasOrq: cuatro tarjetas que se voltean con las fallas de la orquestación.
   FotoNube es una app ficticia. Los datos reales salen de ejemplos/orquestacion_s7.py. */
import { useFuentes, useIdSvg, Pie, Particulas, miles, suave, ver } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, caminoFlecha, pxQueCabe } from './grafo.jsx';
import { D, MarcaReal, Marca } from './datos.jsx';

/* ---------------------------------------------------------------- Cinco patrones */

const PATRONES = [
  {
    id: 'encadenamiento', nombre: 'Encadenamiento',
    cuando: 'Conviene cuando la tarea se parte en pasos fijos. Cada paso es más fácil, a cambio de más latencia.',
    pedido: 'Escribe las notas de la versión 4.3 a partir de sus commits.',
    nodos: {
      in: { n: nodo(78, 128, 120, 56, 'pildora'), t: 'Pedido' },
      l1: { n: nodo(262, 128, 170, 70), t: 'LLM 1', s: 'lee los commits' },
      puerta: { n: nodo(468, 128, 190, 118, 'rombo'), t: ['¿Están los', 'dos cambios?'] },
      l2: { n: nodo(676, 128, 170, 70), t: 'LLM 2', s: 'agrupa los cambios' },
      l3: { n: nodo(870, 128, 170, 70), t: 'LLM 3', s: 'escribe las notas' },
      out: { n: nodo(1068, 128, 150, 56, 'pildora'), t: 'Notas' },
      salida: { n: nodo(468, 262, 190, 50, 'pildora'), t: 'Para y avisa' },
    },
    aristas: [['in', 'l1'], ['l1', 'puerta'], ['puerta', 'l2', 'sí'], ['l2', 'l3'], ['l3', 'out'], ['puerta', 'salida', 'no']],
    caminos: [['in', 'l1', 'puerta', 'l2', 'l3', 'out']],
  },
  {
    id: 'enrutamiento', nombre: 'Enrutamiento',
    cuando: 'Conviene cuando hay categorías distintas y clasificar es confiable. Cada ruta trae sus instrucciones y herramientas.',
    pedido: 'P-01: «La prueba test_subir_lote falla en main desde el último commit. ¿Qué la rompe?»',
    nodos: {
      in: { n: nodo(84, 150, 128, 56, 'pildora'), t: 'Pedido' },
      router: { n: nodo(318, 150, 190, 128, 'rombo'), t: 'Enrutador' },
      codigo: { n: nodo(640, 40, 230, 52), t: 'Código' },
      documentacion: { n: nodo(640, 113, 230, 52), t: 'Documentación' },
      despliegue: { n: nodo(640, 186, 230, 52), t: 'Despliegue' },
      respaldo: { n: nodo(640, 259, 230, 52), t: 'Respaldo', s: 'pide aclarar' },
    },
    aristas: [['in', 'router'], ['router', 'codigo'], ['router', 'documentacion'], ['router', 'despliegue'], ['router', 'respaldo']],
    caminos: [['in', 'router', 'codigo']],
    rutasReales: true,
  },
  {
    id: 'paralelizacion', nombre: 'Paralelización',
    cuando: 'Conviene cuando las subtareas son independientes, o cuando varias respuestas dan más confianza.',
    pedido: 'Revisa el pull request 812: seguridad, pruebas y estilo a la vez.',
    nodos: {
      in: { n: nodo(104, 150, 168, 56, 'pildora'), t: 'Pull request 812' },
      seg: { n: nodo(430, 48, 190, 58), t: 'Seguridad' },
      pru: { n: nodo(430, 150, 190, 58), t: 'Pruebas' },
      est: { n: nodo(430, 252, 190, 58), t: 'Estilo' },
      agr: { n: nodo(748, 150, 190, 70), t: 'Agregador', s: 'une las revisiones' },
      out: { n: nodo(1028, 150, 160, 56, 'pildora'), t: 'Revisión' },
    },
    aristas: [['in', 'seg'], ['in', 'pru'], ['in', 'est'], ['seg', 'agr'], ['pru', 'agr'], ['est', 'agr'], ['agr', 'out']],
    caminos: [['in', 'seg', 'agr', 'out'], ['in', 'pru', 'agr', 'out'], ['in', 'est', 'agr', 'out']],
  },
  {
    id: 'orquestador', nombre: 'Orquestador con trabajadores',
    cuando: 'Conviene cuando no se sabe de antemano qué subtareas hacen falta. El orquestador las decide con el pedido.',
    pedido: 'Actualiza la documentación de los endpoints que cambiaron en la 4.3.',
    nodos: {
      in: { n: nodo(80, 150, 124, 56, 'pildora'), t: 'Pedido' },
      orq: { n: nodo(300, 150, 200, 76), t: 'Orquestador', s: 'decide las subtareas' },
      w1: { n: nodo(608, 48, 240, 58), t: 'Trabajador', s: '/fotos/lote' },
      w2: { n: nodo(608, 150, 240, 58), t: 'Trabajador', s: '/albumes/sincronizar' },
      w3: { n: nodo(608, 252, 240, 58), t: 'Trabajador', s: '/auth/token' },
      sint: { n: nodo(900, 150, 190, 70), t: 'Sintetizador' },
      out: { n: nodo(1086, 150, 130, 56, 'pildora'), t: 'Docs' },
    },
    aristas: [['in', 'orq'], ['orq', 'w1', null, true], ['orq', 'w2', null, true], ['orq', 'w3', null, true], ['w1', 'sint'], ['w2', 'sint'], ['w3', 'sint'], ['sint', 'out']],
    caminos: [['in', 'orq', 'w1', 'sint', 'out'], ['in', 'orq', 'w2', 'sint', 'out'], ['in', 'orq', 'w3', 'sint', 'out']],
  },
  {
    id: 'evaluador', nombre: 'Evaluador con optimizador',
    cuando: 'Conviene cuando hay criterios claros, y revisar y corregir mejora el resultado de forma medible.',
    pedido: 'Escribe el mensaje de error de E-2041 para los usuarios.',
    nodos: {
      in: { n: nodo(84, 150, 128, 56, 'pildora'), t: 'Pedido' },
      gen: { n: nodo(360, 150, 210, 76), t: 'Generador', s: 'escribe el mensaje' },
      eva: { n: nodo(760, 150, 210, 76), t: 'Evaluador', s: 'lo revisa con criterios' },
      out: { n: nodo(1052, 150, 170, 56, 'pildora'), t: 'Aceptado' },
    },
    aristas: [['in', 'gen'], ['gen', 'eva', 'propuesta', false, -70], ['eva', 'gen', 'rechazada + comentarios', false, -70], ['eva', 'out', 'aceptada']],
    caminos: [['in', 'gen', 'eva', 'gen', 'eva', 'out']],
  },
];

/* Un camino SVG que pasa por los centros de los nodos, para las partículas. */
function caminoPor(nodos, ids) {
  return ids.map((id, i) => `${i ? 'L' : 'M'}${nodos[id].n.x} ${nodos[id].n.y}`).join(' ');
}

function GrafoPatron({ p, idPunta, quieto }) {
  const nodos = p.nodos;
  return (
    <g>
      {p.aristas.map(([a, b, rotulo, punteada, curva], i) => (
        <Flecha key={i} de={nodos[a].n} a={nodos[b].n} rotulo={rotulo || undefined} punteada={!!punteada} curva={curva || 0}
          idPunta={idPunta} clase="flecha-encendida" pxRotulo={14} />
      ))}
      {Object.entries(nodos).map(([id, x]) => (
        <Nodo key={id} n={x.n} titulo={x.t} sub={x.s} px={x.n.forma === 'rombo' ? 17 : 19} pxSub={13}
          clase={id === 'in' || id === 'out' ? '' : 'acento'} />
      ))}
      {p.caminos.map((c, k) => (
        <Particulas key={k} d={caminoPor(nodos, c)} n={2} c="var(--t4)" dur={4.2} r={7} quieto={quieto} />
      ))}
    </g>
  );
}

/* La versión pequeña de cada patrón: formas sin texto, para la vista de los cinco juntos. */
function MiniPatron({ id }) {
  const caja = (x, y, w = 34, h = 22, k) => <rect key={k} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} className="mini-caja" />;
  const linea = (x1, y1, x2, y2, k) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className="mini-linea" />;
  const g = [];
  if (id === 'encadenamiento') {
    [20, 62, 104, 146].forEach((x, i) => g.push(caja(x, 40, 30, 20, `c${i}`)));
    [41, 83, 125].forEach((x, i) => g.push(linea(x - 6, 40, x + 6, 40, `l${i}`)));
  } else if (id === 'enrutamiento') {
    g.push(<polygon key="r" points="40,40 58,24 76,40 58,56" className="mini-caja" />);
    [14, 32, 50, 68].forEach((y, i) => { g.push(linea(76, 40, 112, y, `l${i}`)); g.push(caja(132, y, 34, 13, `c${i}`)); });
  } else if (id === 'paralelizacion') {
    [18, 40, 62].forEach((y, i) => { g.push(linea(30, 40, 66, y, `a${i}`)); g.push(caja(84, y, 34, 16, `c${i}`)); g.push(linea(102, y, 130, 40, `b${i}`)); });
    g.push(caja(148, 40, 34, 22, 'agr'));
  } else if (id === 'orquestador') {
    g.push(caja(26, 40, 36, 24, 'o'));
    [18, 40, 62].forEach((y, i) => { g.push(<line key={`a${i}`} x1={44} y1={40} x2={68} y2={y} className="mini-linea punteada" />); g.push(caja(88, y, 34, 16, `c${i}`)); g.push(linea(106, y, 130, 40, `b${i}`)); });
    g.push(caja(148, 40, 34, 22, 's'));
  } else {
    g.push(caja(46, 40, 44, 26, 'g'));
    g.push(caja(124, 40, 44, 26, 'e'));
    g.push(<path key="p1" d="M68 32 Q85 14 102 32" className="mini-linea" />);
    g.push(<path key="p2" d="M102 48 Q85 66 68 48" className="mini-linea" />);
  }
  return <svg className="mini-patron" viewBox="0 0 170 80" aria-hidden="true">{g}</svg>;
}

export function CincoPatrones({ paso = 0, final, quieto }) {
  useFuentes();
  const idP = useIdSvg('punta-patrones');
  const p = final ? 0 : paso;
  if (p === 0) {
    return (
      <div className="programa-cuerpo">
        <div className="patrones-rejilla">
          {PATRONES.map((x, i) => (
            <div key={x.id} className="patron-tarjeta">
              <span className="n">{i + 1}</span>
              <MiniPatron id={x.id} />
              <h4>{x.nombre}</h4>
              <p>{x.cuando}</p>
            </div>
          ))}
        </div>
        <div className="fila-marcas">
          <p className="pie-programa">Los cinco patrones de flujos de Anthropic (2024). Cada clic muestra uno, con un pedido de FotoNube.</p>
          <Marca tipo="ilustrativo" texto="Pedidos ilustrativos" />
        </div>
      </div>
    );
  }
  const patron = PATRONES[p - 1];
  return (
    <div className="programa-cuerpo">
      <div className="patrones-pestanas" aria-hidden="true">
        {PATRONES.map((x, i) => (
          <span key={x.id} className={i === p - 1 ? 'activa' : i < p - 1 ? 'vista' : ''}>{x.nombre}</span>
        ))}
      </div>
      <svg className="diagrama prog-svg" viewBox="0 0 1160 300" role="img" aria-label={`${patron.nombre}: ${patron.cuando}`}>
        <defs>
          <Punta id={idP} />
        </defs>
        <GrafoPatron key={patron.id} p={patron} idPunta={idP} quieto={quieto} />
        {patron.rutasReales ? <RutasReales nodos={patron.nodos} /> : null}
      </svg>
      <div className="fila-marcas">
        <p className="pie-programa"><b>{patron.nombre}.</b> {patron.cuando} <span className="patron-pedido">Pedido: {patron.pedido}</span></p>
        {patron.rutasReales ? <MarcaReal texto={`Rutas reales: ${D.rutas.aciertos} de ${D.rutas.total}`} /> : <Marca tipo="ilustrativo" />}
      </div>
    </div>
  );
}

/* Junto a cada ruta, los pedidos reales que llegaron a ella. */
function RutasReales({ nodos }) {
  const porRuta = {};
  D.pedidos.forEach((p) => {
    const obtenidas = D.rutas.porPedido[p.id] || [];
    (porRuta[p.ruta] = porRuta[p.ruta] || []).push(`${p.id} ${obtenidas.filter((r) => r === p.ruta).length}/${obtenidas.length}`);
  });
  return (
    <g>
      {['codigo', 'documentacion', 'despliegue', 'respaldo'].map((r) => (
        <text key={r} x={nodos[r].n.x + nodos[r].n.w / 2 + 16} y={nodos[r].n.y} dominantBaseline="central" fontSize={15} className="t-suave">
          {(porRuta[r] || []).join(' · ')}
        </text>
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- Supervisor y subagentes */

const SN = {
  pedido: nodo(96, 64, 148, 56, 'pildora'),
  sup: nodo(580, 64, 250, 70),
  sub1: nodo(300, 212, 290, 66),
  sub2: nodo(860, 212, 290, 66),
  resp: nodo(1064, 64, 160, 56, 'pildora'),
};

const PIE_SUP = [
  'Un supervisor con dos subagentes. Cada subagente es una herramienta del supervisor.',
  'El pedido llega al supervisor. Es el único que habla con quien pregunta.',
  'El supervisor delega: le escribe un encargo a cada subagente.',
  'Cada subagente trabaja con su propio contexto y devuelve un resumen corto. Es aislar, de la sesión 6.',
  'El supervisor combina los resúmenes y responde.',
  'El contador suma los tokens de todos los agentes. Un solo agente, con las mismas herramientas, para comparar.',
];

function Barra({ x, y, w, valor, max, c, rotulo }) {
  const ancho = Math.max(4, (w * valor) / max);
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={6} fill="var(--fondo-alto)" stroke="var(--borde)" />
      <rect x={x} y={y} width={ancho} height={22} rx={6} fill={suave(c, 55)} stroke={c} />
      <text x={x + w + 12} y={y + 11} dominantBaseline="central" fontSize={15} className="t-titulo">{rotulo}</text>
    </g>
  );
}

export function SupervisorSubagentes({ paso = 0, final, quieto }) {
  useFuentes();
  const idP = useIdSvg('punta-sup');
  const p = final ? 5 : paso;
  const S = D.supervisor;
  const c = S.corrida;
  const ag = c.por_agente;
  const tokensDe = (a) => miles(a.tokens_entrada + a.tokens_salida);
  const on = (k) => p >= k;
  const sub1 = c.delegaciones.find((x) => x.subagente === 'revisor_de_registros') || c.delegaciones[0];
  const sub2 = c.delegaciones.find((x) => x.subagente === 'revisor_de_cambios') || c.delegaciones[1];
  const max = Math.max(c.total.tokens_entrada + c.total.tokens_salida, S.un_agente.tokens_entrada + S.un_agente.tokens_salida);
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 290" role="img"
        aria-label="Un pedido llega al supervisor, que delega en el revisor de registros y en el revisor de cambios. Cada uno trabaja con su propio contexto y devuelve un resumen. El supervisor responde.">
        <defs>
          <Punta id={idP} />
        </defs>
        <Flecha de={SN.pedido} a={SN.sup} idPunta={idP} clase={on(1) ? 'flecha-encendida' : ''} />
        <Flecha de={SN.sup} a={SN.sub1} curva={-58} rotulo="encargo" idPunta={idP} clase={on(2) ? 'flecha-encendida' : ''} />
        <Flecha de={SN.sub1} a={SN.sup} curva={-58} rotulo="resumen" idPunta={idP} clase={on(3) ? 'flecha-encendida-2' : ''} />
        <Flecha de={SN.sup} a={SN.sub2} curva={58} rotulo="encargo" idPunta={idP} clase={on(2) ? 'flecha-encendida' : ''} />
        <Flecha de={SN.sub2} a={SN.sup} curva={58} rotulo="resumen" idPunta={idP} clase={on(3) ? 'flecha-encendida-2' : ''} />
        <Flecha de={SN.sup} a={SN.resp} idPunta={idP} clase={on(4) ? 'flecha-encendida' : ''} />
        <Nodo n={SN.pedido} titulo="Pedido" px={19} />
        <Nodo n={SN.sup} titulo="Supervisor" sub={on(5) ? `${tokensDe(ag.supervisor)} tokens` : 'el agente principal'} px={22} pxSub={14}
          clase={`acento ${on(1) ? 'nodo-encendido' : ''}`} />
        <Nodo n={SN.sub1} titulo="Revisor de registros" sub={on(3) ? `su contexto: ${tokensDe(ag.revisor_de_registros)} tokens` : 'subagente'} px={19} pxSub={14}
          clase={`acento-2 ${on(3) ? 'nodo-encendido' : ''}`} />
        <Nodo n={SN.sub2} titulo="Revisor de cambios" sub={on(3) ? `su contexto: ${tokensDe(ag.revisor_de_cambios)} tokens` : 'subagente'} px={19} pxSub={14}
          clase={`acento-2 ${on(3) ? 'nodo-encendido' : ''}`} />
        <Nodo n={SN.resp} titulo="Respuesta" px={18} clase={on(4) ? 'acento nodo-encendido' : ''} />
        {on(1) && !on(2) ? <Particulas d={`M${SN.pedido.x} ${SN.pedido.y} L${SN.sup.x} ${SN.sup.y}`} n={2} c="var(--t4)" dur={2} r={6} quieto={quieto} /> : null}
      </svg>
      <div className="sup-panel">
        {p === 0 ? <p className="sup-texto suave">{S.pedido}</p> : null}
        {p === 1 ? <p className="sup-texto"><b>Pedido:</b> {S.pedido}</p> : null}
        {p === 2 ? (
          <p className="sup-texto"><b>Encargo al revisor de registros:</b> «{sub1.pedido}»</p>
        ) : null}
        {p === 3 ? (
          <p className="sup-texto"><b>Resumen del revisor de registros:</b> «{sub1.resumen}»</p>
        ) : null}
        {p === 4 ? <p className="sup-texto"><b>Respuesta del supervisor:</b> «{c.respuesta}»</p> : null}
        {p >= 5 ? (
          <svg className="diagrama sup-barras" viewBox="0 0 1160 96" role="img" aria-label="Tokens de todos los agentes juntos frente a un solo agente">
            <text x={0} y={22} dominantBaseline="central" fontSize={17} className="t-titulo">Supervisor y subagentes</text>
            <Barra x={260} y={11} w={560} valor={c.total.tokens_entrada + c.total.tokens_salida} max={max} c="var(--acento)"
              rotulo={`${miles(c.total.tokens_entrada + c.total.tokens_salida)} tokens · ${c.total.llamadas} llamadas · USD ${c.total.costo_usd}`} />
            <text x={0} y={70} dominantBaseline="central" fontSize={17} className="t-titulo">Un solo agente</text>
            <Barra x={260} y={59} w={560} valor={S.un_agente.tokens_entrada + S.un_agente.tokens_salida} max={max} c="var(--t4)"
              rotulo={`${miles(S.un_agente.tokens_entrada + S.un_agente.tokens_salida)} tokens · ${S.un_agente.llamadas} llamadas · USD ${S.un_agente.costo_usd}`} />
          </svg>
        ) : null}
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_SUP} paso={p} />
        <MarcaReal />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- La balanza */

const PLATOS = [
  { lado: 'gana', t: 'Un contexto propio por subagente', s: 'aislar, de la sesión 6' },
  { lado: 'paga', t: 'Unas 15 veces los tokens de un chat', s: 'Anthropic, 2025' },
  { lado: 'gana', t: 'Leer en paralelo: más amplio y rápido', s: '+90.2 % en su evaluación interna' },
  { lado: 'paga', t: 'Decisiones que chocan al escribir', s: 'Cognition, 2025' },
];

export function LaBalanza({ paso = 0, final }) {
  useFuentes();
  const p = final ? PLATOS.length : paso;
  const vistos = PLATOS.slice(0, p);
  const gana = vistos.filter((x) => x.lado === 'gana');
  const paga = vistos.filter((x) => x.lado === 'paga');
  const angulo = (paga.length - gana.length) * 7; // se inclina hacia el lado más pesado
  const cx = 580;
  const cy = 70;
  const brazo = 400;
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 330" role="img"
        aria-label="Una balanza: a la izquierda lo que se gana con varios agentes y a la derecha lo que se paga.">
        <polygon points={`${cx},${cy} ${cx - 34},${cy + 230} ${cx + 34},${cy + 230}`} className="balanza-pie" />
        <g style={{ transform: `rotate(${angulo}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'transform .8s cubic-bezier(.3,.7,.2,1)' }}>
          <line x1={cx - brazo} y1={cy} x2={cx + brazo} y2={cy} className="balanza-brazo" />
          <circle cx={cx} cy={cy} r={9} className="balanza-eje" />
          {[{ x: cx - brazo, lista: gana, t: 'Lo que se gana', c: 'var(--exito)' }, { x: cx + brazo, lista: paga, t: 'Lo que se paga', c: 'var(--alerta)' }].map((lado) => (
            <g key={lado.t} style={{ transform: `rotate(${-angulo}deg)`, transformOrigin: `${lado.x}px ${cy}px`, transition: 'transform .8s cubic-bezier(.3,.7,.2,1)' }}>
              <line x1={lado.x} y1={cy} x2={lado.x} y2={cy + 34} className="balanza-cuerda" />
              <text x={lado.x} y={cy + 50} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} style={{ fill: lado.c }}>{lado.t}</text>
              {lado.lista.map((x, i) => {
                const y = cy + 82 + i * 76;
                const w = 330;
                const px = pxQueCabe(x.t, 18, w - 26, 700);
                return (
                  <g key={x.t}>
                    <rect x={lado.x - w / 2} y={y} width={w} height={64} rx={14} fill={suave(lado.c, 16)} stroke={lado.c} strokeWidth={2} />
                    <text x={lado.x} y={y + 22} textAnchor="middle" dominantBaseline="central" fontSize={px} fontWeight={700} className="t-titulo">{x.t}</text>
                    <text x={lado.x} y={y + 45} textAnchor="middle" dominantBaseline="central" fontSize={14} className="t-suave">{x.s}</text>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </svg>
      <div className="fila-marcas">
        <p className="pie-programa">{p >= PLATOS.length ? 'Leer en paralelo sí, escribir en paralelo no (Chase, 2025). Y primero, un solo agente (OpenAI, 2025).' : 'Cada clic agrega un elemento a un lado de la balanza.'}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Cuatro fallas de la orquestación */

const FALLAS = [
  {
    n: '1', titulo: 'La ruta equivocada', frente: 'Un pedido ambiguo llega a una ruta que no le toca.',
    caso: 'En FotoNube', texto: '«Arregla lo de ayer» debe ir a la ruta de respaldo, que pide aclarar. En código, el asistente adivinaría.',
    marca: 'ilustrativo',
  },
  {
    n: '2', titulo: 'El subagente que falla', frente: 'Un subagente no puede hacer su parte.',
    caso: 'En una corrida real', texto: 'El revisor de cambios no sabía qué versión revisar. El supervisor no adivinó: reportó que no podía confirmar la causa.',
    marca: 'real',
  },
  {
    n: '3', titulo: 'El bucle entre agentes', frente: 'Dos agentes se pasan la tarea y nadie termina.',
    caso: 'En LangGraph', texto: 'El límite de recursión corta el bucle en el paso 10, con GraphRecursionError. Es el límite de pasos del bloque 4.1.',
    marca: 'simulado',
  },
  {
    n: '4', titulo: 'Los errores en cascada', frente: 'Un resultado equivocado alimenta al agente siguiente.',
    caso: 'En FotoNube', texto: 'El revisor de registros anota la versión 4.2.1 en vez de la 4.3.0. El de cambios revisa la versión equivocada.',
    marca: 'ilustrativo',
  },
];

export function CuatroFallasOrq({ paso = 0, final }) {
  const p = final ? FALLAS.length : paso;
  return (
    <div className="programa-cuerpo">
      <div className="fallas-rejilla">
        {FALLAS.map((f, i) => (
          <div key={f.n} className={`falla ${i < p ? 'volteada' : ''}`}>
            <div className="falla-giro">
              <div className="falla-frente">
                <span className="n">{f.n}</span>
                <h3>{f.titulo}</h3>
                <p>{f.frente}</p>
              </div>
              <div className="falla-dorso">
                <h4>{f.titulo} · {f.caso}</h4>
                <p>{f.texto}</p>
                {f.marca === 'real' ? <MarcaReal /> : <Marca tipo={f.marca} />}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">Cada clic voltea una tarjeta. El Laboratorio 7A provoca estas fallas y las prueba.</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Tres formas de coordinar agentes */

export function TresFormas() {
  useFuentes();
  const idP = useIdSvg('punta-formas');
  const P1 = { sup: nodo(190, 92, 200, 58), a: nodo(100, 240, 150, 50), b: nodo(280, 240, 150, 50) };
  const P2 = { ped: nodo(500, 70, 130, 48, 'pildora'), a: nodo(500, 165, 200, 54), b: nodo(500, 265, 200, 54) };
  const P3 = { ped: nodo(810, 70, 130, 48, 'pildora'), r: nodo(810, 160, 150, 96, 'rombo'), a: nodo(740, 270, 150, 50), b: nodo(1000, 270, 150, 50) };
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 310" role="img"
        aria-label="Tres formas de coordinar agentes: un supervisor que llama a subagentes como herramientas, un traspaso entre agentes y un enrutador que reparte.">
        <defs>
          <Punta id={idP} />
        </defs>
        <text x={190} y={22} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo t-acento">Supervisor y subagentes</text>
        <Flecha de={P1.sup} a={P1.a} rotulo="herramienta" idPunta={idP} pxRotulo={13} />
        <Flecha de={P1.sup} a={P1.b} rotulo="herramienta" idPunta={idP} pxRotulo={13} />
        <Nodo n={P1.sup} titulo="Supervisor" px={20} clase="acento nodo-encendido" />
        <Nodo n={P1.a} titulo="Subagente" px={17} clase="acento-2" />
        <Nodo n={P1.b} titulo="Subagente" px={17} clase="acento-2" />
        <line x1={390} y1={10} x2={390} y2={300} className="separador" />
        <text x={500} y={22} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo t-acento">Traspaso</text>
        <Flecha de={P2.ped} a={P2.a} idPunta={idP} />
        <Flecha de={P2.a} a={P2.b} rotulo="le pasa la conversación" idPunta={idP} pxRotulo={13} />
        <Nodo n={P2.ped} titulo="Pedido" px={17} />
        <Nodo n={P2.a} titulo="Agente de triaje" px={17} clase="acento" />
        <Nodo n={P2.b} titulo="Agente de pedidos" sub="ahora habla él" px={17} pxSub={12} clase="acento-2" />
        <line x1={640} y1={10} x2={640} y2={300} className="separador" />
        <text x={870} y={22} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={700} className="t-titulo t-acento">Enrutador</text>
        <Flecha de={P3.ped} a={P3.r} idPunta={idP} />
        <Flecha de={P3.r} a={P3.a} idPunta={idP} />
        <Flecha de={P3.r} a={P3.b} idPunta={idP} />
        <Nodo n={P3.ped} titulo="Pedido" px={17} />
        <Nodo n={P3.r} titulo="Enrutador" px={16} clase="acento" />
        <Nodo n={P3.a} titulo="Agente A" px={17} clase="acento-2" />
        <Nodo n={P3.b} titulo="Agente B" px={17} clase="acento-2" />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- El grafo final del asistente de ingeniería */

export function GrafoFinal() {
  useFuentes();
  const idP = useIdSvg('punta-final');
  const N2 = {
    ped: nodo(70, 170, 110, 52, 'pildora'),
    r: nodo(240, 170, 150, 112, 'rombo'),
    cod: nodo(480, 42, 200, 50),
    doc: nodo(480, 122, 200, 50),
    sup: nodo(470, 222, 200, 56),
    resp: nodo(480, 310, 200, 50),
    rr: nodo(812, 186, 220, 48),
    rc: nodo(812, 264, 220, 48),
    fin: nodo(1074, 150, 140, 52, 'pildora'),
  };
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 340" role="img"
        aria-label="El grafo final del asistente de ingeniería: un enrutador reparte entre código, documentación, despliegue con un supervisor y dos revisores, y respaldo, que pide aclarar.">
        <defs>
          <Punta id={idP} />
        </defs>
        <Flecha de={N2.ped} a={N2.r} idPunta={idP} />
        {['cod', 'doc', 'sup', 'resp'].map((k) => <Flecha key={k} de={N2.r} a={N2[k]} idPunta={idP} />)}
        <Flecha de={N2.sup} a={N2.rr} rotulo="delega" idPunta={idP} pxRotulo={13} desplazar={{ x: 18, y: -6 }} />
        <Flecha de={N2.sup} a={N2.rc} rotulo="pasa la versión" idPunta={idP} pxRotulo={13} desplazar={{ x: 26, y: 10 }} />
        {['cod', 'doc'].map((k) => <Flecha key={k} de={N2[k]} a={N2.fin} idPunta={idP} />)}
        <Flecha de={N2.rr} a={N2.fin} idPunta={idP} />
        <Flecha de={N2.rc} a={N2.fin} idPunta={idP} />
        <Nodo n={N2.ped} titulo="Pedido" px={17} />
        <Nodo n={N2.r} titulo="Enrutador" px={16} clase="acento nodo-encendido" />
        <Nodo n={N2.cod} titulo="Código" sub="un agente con sus herramientas" px={17} pxSub={11} clase="acento" />
        <Nodo n={N2.doc} titulo="Documentación" sub="una cadena de tres pasos" px={17} pxSub={11} clase="acento" />
        <Nodo n={N2.sup} titulo="Despliegue" sub="un supervisor" px={17} pxSub={11} clase="acento" />
        <Nodo n={N2.resp} titulo="Respaldo" sub="pide aclarar" px={17} pxSub={11} />
        <Nodo n={N2.rr} titulo="Revisor de registros" sub="solo lee" px={16} pxSub={11} clase="acento-2" />
        <Nodo n={N2.rc} titulo="Revisor de cambios" sub="solo lee" px={16} pxSub={11} clase="acento-2" />
        <Nodo n={N2.fin} titulo="Respuesta" px={17} />
        <Chip x={1060} y={316} texto="recursion_limit = 25" px={14} clase="chip-acento" />
      </svg>
      <div className="fila-marcas">
        <p className="pie-programa">El grafo final de un grupo, con el ejemplo de FotoNube: su patrón, sus rutas, sus subagentes y su límite.</p>
        <Marca tipo="ilustrativo" />
      </div>
    </div>
  );
}
