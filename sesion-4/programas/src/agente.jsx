/* Programas del bloque 4.1: qué es un agente y cómo se lee su traza.
   Los datos de las trazas salen de ejemplos/agente_s4.py (ver datos.jsx). */
import { useFuentes, useIdSvg, Particulas, Pie, Ilustrativo, ver, miles } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip, caminoFlecha } from './grafo.jsx';
import { AG, CU, TRAZAS, MENSAJES_REALES, TOKENS_FIJOS, marcaTraza, usd } from './datos.jsx';

const { useState } = React;

/* ---------------------------------------------------------------- de una llamada a un ciclo */
export function LlamadaACiclo({ paso = 0, final, quieto }) {
  useFuentes();
  const id = useIdSvg('punta-ciclo');
  const p = final ? 1 : paso;
  const T = nodo(260, 70, 170, 50, 'pildora');
  const M1 = nodo(260, 165, 190, 66);
  const R1 = nodo(260, 260, 170, 50, 'pildora');
  const P = nodo(680, 70, 150, 50, 'pildora');
  const M2 = nodo(680, 165, 180, 66);
  const H = nodo(1040, 165, 200, 66);
  const R2 = nodo(680, 260, 200, 50, 'pildora');
  const vuelta = caminoFlecha(H, M2, -40);
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama" viewBox="0 0 1160 300" role="img" aria-label="La capa 2 hace una llamada; un agente repite la llamada en un ciclo">
        <defs>
          <Punta id={id} />
        </defs>
        <text x={260} y={16} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} className="t-titulo">La capa 2: una llamada</text>
        <Flecha de={T} a={M1} idPunta={id} />
        <Flecha de={M1} a={R1} idPunta={id} />
        <Nodo n={T} titulo="Texto" px={19} />
        <Nodo n={M1} titulo="Modelo" sub="una sola llamada" px={21} pxSub={14} />
        <Nodo n={R1} titulo="Registro" px={19} />
        <line x1={505} y1={10} x2={505} y2={290} className="separador" />
        <g className={ver(p >= 1)}>
          <text x={860} y={16} textAnchor="middle" dominantBaseline="central" fontSize={21} fontWeight={700} className="t-titulo t-acento">Un agente: un ciclo</text>
          <Flecha de={P} a={M2} idPunta={id} />
          <Flecha de={M2} a={H} curva={-40} idPunta={id} clase="flecha-encendida" rotulo="pide" />
          <Flecha de={H} a={M2} curva={-40} idPunta={id} clase="flecha-encendida" rotulo="resultado" />
          <Flecha de={M2} a={R2} idPunta={id} />
          {p >= 1 ? <Particulas d={vuelta.d} n={2} c="var(--acento)" dur={2.8} r={5} quieto={quieto} /> : null}
          <Nodo n={P} titulo="Pedido" px={19} />
          <Nodo n={M2} titulo="Modelo" sub="decide cada paso" px={21} pxSub={14} clase="acento nodo-encendido" />
          <Nodo n={H} titulo="Herramientas" sub="el programa las corre" px={20} pxSub={14} />
          <Nodo n={R2} titulo="Respuesta final" px={19} />
        </g>
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- el agente y su entorno (Russell y Norvig) */
export function AgenteEntorno() {
  useFuentes();
  const id = useIdSvg('punta-entorno');
  const A = nodo(290, 180, 360, 250);
  const E = nodo(900, 180, 320, 250);
  const S = nodo(385, 110, 150, 52);
  const Ac = nodo(385, 250, 150, 52);
  const Q = nodo(190, 180, 74, 74, 'circulo');
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama" viewBox="0 0 1160 340" role="img" aria-label="Un agente percibe su entorno con sensores y actúa sobre él con actuadores">
        <defs>
          <Punta id={id} />
        </defs>
        <g className="nodo acento">
          <rect x={A.x - A.w / 2} y={A.y - A.h / 2} width={A.w} height={A.h} rx={18} />
        </g>
        <text x={A.x} y={A.y - A.h / 2 - 22} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} className="t-acento">Agente</text>
        <Flecha de={S} a={Q} curva={-18} idPunta={id} />
        <Flecha de={Q} a={Ac} curva={-18} idPunta={id} />
        <Nodo n={S} titulo="Sensores" px={18} />
        <Nodo n={Ac} titulo="Actuadores" px={18} />
        <Nodo n={Q} titulo="?" px={30} clase="acento-2" />
        <g className="nodo acento-2">
          <rect x={E.x - E.w / 2} y={E.y - E.h / 2} width={E.w} height={E.h} rx={18} />
        </g>
        <text x={E.x} y={E.y - E.h / 2 - 22} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} className="t-acento-2">Entorno</text>
        <text x={E.x} y={E.y} textAnchor="middle" dominantBaseline="central" fontSize={18} className="t-suave">la parte del mundo que importa</text>
        <Flecha de={nodo(E.x - E.w / 2 + 1, S.y, 2, 2)} a={S} rotulo="percepciones" idPunta={id} />
        <Flecha de={Ac} a={nodo(E.x - E.w / 2 - 1, Ac.y, 2, 2)} rotulo="acciones" idPunta={id} />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- lo que midió ReAct (Yao et al., 2023) */
const REACT_TAREAS = [
  { tarea: 'HotpotQA', medida: 'exactitud de la respuesta', barras: [['Solo razonar (CoT)', 29.4], ['Solo actuar (Act)', 25.7], ['ReAct', 27.4]] },
  { tarea: 'FEVER', medida: 'exactitud', barras: [['Solo razonar (CoT)', 56.3], ['Solo actuar (Act)', 58.9], ['ReAct', 60.9]] },
  { tarea: 'ALFWorld', medida: 'tareas logradas, mejor de 6', barras: [['Solo actuar (Act)', 45], ['ReAct', 71]] },
  { tarea: 'WebShop', medida: 'compras logradas', barras: [['Solo actuar (Act)', 30.1], ['ReAct', 40.0]] },
];
const COLOR_METODO = { 'Solo razonar (CoT)': 'var(--t2)', 'Solo actuar (Act)': 'var(--t4)', ReAct: 'var(--acento)' };

export function ResultadosReAct() {
  return (
    <div className="programa-cuerpo resultados-react">
      <div className="rr-paneles">
        {REACT_TAREAS.map((t) => (
          <div key={t.tarea} className="rr-panel">
            <h3>{t.tarea}</h3>
            <p className="rr-medida">{t.medida}, %</p>
            {t.barras.map(([m, v]) => (
              <div key={m} className={`rr-barra ${m === 'ReAct' ? 'rr-react' : ''}`}>
                <span className="rr-metodo">{m}</span>
                <span className="rr-pista"><span className="rr-valor" style={{ width: `${v}%`, background: COLOR_METODO[m] }} /></span>
                <b>{v.toFixed(1)}</b>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- percibir, decidir, actuar */
const PIE_PDA = [
  'Un agente con un LLM: el pedido entra, el modelo decide y una herramienta actúa.',
  'Percibe: el modelo lee el pedido del usuario.',
  'Decide: ¿responder ya, o usar una herramienta?',
  'Actúa: pide una herramienta, y el programa la ejecuta.',
  'El resultado vuelve al modelo. Es lo que percibe en el paso siguiente.',
  'Cuando ya no necesita herramientas, responde. El ciclo se cierra.',
];

export function PercibirDecidirActuar({ paso = 0, final, quieto }) {
  useFuentes();
  const id = useIdSvg('punta-pda');
  const p = final ? 5 : paso;
  const P = nodo(110, 150, 170, 66, 'pildora');
  const M = nodo(420, 150, 230, 104);
  const H = nodo(760, 150, 210, 86);
  const R = nodo(420, 330, 240, 66, 'pildora');
  const vuelta = caminoFlecha(H, M, -80);
  const luz = (k) => (p >= k ? 'acento nodo-encendido' : p > 0 ? 'nodo-apagado' : '');
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama" viewBox="0 0 1000 400" role="img" aria-label="Percibir, decidir y actuar">
        <defs>
          <Punta id={id} />
        </defs>
        <Flecha de={P} a={M} rotulo="percibe" idPunta={id} clase={p >= 1 ? 'flecha-encendida' : 'flecha-tenue'} />
        <g className={ver(p >= 3)}>
          <Flecha de={M} a={H} curva={-60} rotulo="actúa" idPunta={id} clase="flecha-encendida" />
        </g>
        <g className={ver(p >= 4)}>
          <Flecha de={H} a={M} curva={-60} rotulo="resultado" idPunta={id} clase="flecha-encendida" />
          <Particulas d={vuelta.d} n={2} c="var(--acento)" dur={2.6} r={5} quieto={quieto || p < 4} />
        </g>
        <g className={ver(p >= 5)}>
          <Flecha de={M} a={R} rotulo="responde" idPunta={id} clase="flecha-encendida" />
        </g>
        <Nodo n={P} titulo="Pedido" px={22} clase={luz(1)} />
        <Nodo n={M} titulo="Modelo" sub={p >= 2 ? ['¿responder o usar', 'una herramienta?'] : 'el motor de decisión'} px={24} pxSub={14} clase={luz(2)} />
        <Nodo n={H} titulo="Herramienta" sub="el programa la ejecuta" px={22} pxSub={14} clase={p >= 3 ? 'acento nodo-encendido' : p > 0 ? 'nodo-apagado' : ''} />
        <g className={ver(p >= 5)}>
          <Nodo n={R} titulo="Respuesta final" px={22} clase="exito" />
        </g>
      </svg>
      <Pie textos={PIE_PDA} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- pensar, actuar, observar (ReAct) */
const LINEAS_REACT = [
  { tipo: 'pedido', rotulo: 'Pedido', texto: '¿Está al día visorpix?' },
  { tipo: 'pensamiento', rotulo: 'Pensamiento', texto: 'Necesito la versión que usa FotoNube.' },
  { tipo: 'accion', rotulo: 'Acción', texto: 'version_instalada("visorpix")' },
  { tipo: 'observacion', rotulo: 'Observación', texto: 'visorpix 2.3.0' },
  { tipo: 'pensamiento', rotulo: 'Pensamiento', texto: 'Ahora, la última versión publicada.' },
  { tipo: 'accion', rotulo: 'Acción', texto: 'ultima_version("visorpix")' },
  { tipo: 'observacion', rotulo: 'Observación', texto: 'visorpix 2.5.1' },
  { tipo: 'respuesta', rotulo: 'Respuesta', texto: 'No: usa la 2.3.0, y la última es la 2.5.1.' },
];
const VISIBLES_REACT = [0, 1, 2, 3, 4, 8];
const FASE_REACT = [null, null, 'pensamiento', 'accion', 'observacion', 'todo'];
const PIE_REACT = [
  'ReAct intercala razonar y actuar. Lo vemos con el asistente de dependencias de FotoNube.',
  'El pedido llega al agente.',
  'Un razonamiento corto: qué necesita saber.',
  'Una acción: el nombre de una herramienta y su argumento.',
  'La observación: lo que devolvió la herramienta.',
  'El ciclo se repite hasta que el agente puede responder.',
];

export function PensarActuarObservar({ paso = 0, final, quieto }) {
  useFuentes();
  const id = useIdSvg('punta-react');
  const p = final ? 5 : paso;
  const n = VISIBLES_REACT[p];
  const fase = FASE_REACT[p];
  const T = nodo(220, 52, 210, 62, 'pildora');
  const A = nodo(342, 232, 176, 62, 'pildora');
  const O = nodo(98, 232, 188, 62, 'pildora');
  const cls = (f) => (fase === f || fase === 'todo' ? 'acento nodo-encendido' : '');
  const giro = caminoFlecha(O, T, -36);
  return (
    <div className="programa-cuerpo react">
      <svg className="diagrama react-ciclo" viewBox="0 0 440 290" role="img" aria-label="El ciclo de ReAct: pensamiento, acción y observación">
        <defs>
          <Punta id={id} />
        </defs>
        <Flecha de={T} a={A} curva={-36} idPunta={id} clase={fase === 'accion' || fase === 'todo' ? 'flecha-encendida' : ''} />
        <Flecha de={A} a={O} curva={-36} idPunta={id} clase={fase === 'observacion' || fase === 'todo' ? 'flecha-encendida' : ''} />
        <Flecha de={O} a={T} curva={-36} idPunta={id} clase={fase === 'todo' ? 'flecha-encendida' : ''} />
        {fase === 'todo' ? <Particulas d={giro.d} n={1} c="var(--acento)" dur={2.4} r={5} quieto={quieto} /> : null}
        <Nodo n={T} titulo="Pensamiento" px={20} clase={cls('pensamiento')} />
        <Nodo n={A} titulo="Acción" px={20} clase={cls('accion')} />
        <Nodo n={O} titulo="Observación" px={19} clase={cls('observacion')} />
      </svg>
      <ol className="react-traza" aria-live="polite">
        {LINEAS_REACT.map((l, i) => (
          <li key={i} className={`rt-${l.tipo} ${ver(i < n)}`}>
            <span className="rt-rotulo">{l.rotulo}</span>
            {l.tipo === 'accion' ? <code>{l.texto}</code> : <span>{l.texto}</span>}
          </li>
        ))}
      </ol>
      <div className="fila-marcas">
        <Pie textos={PIE_REACT} paso={p} />
        <Ilustrativo texto="Pensamientos ilustrativos" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- armar un agente (3D) */
export const PIEZAS = [
  { titulo: 'El modelo', capa: 'Capa 1 · sesión 2', c: 'var(--t1)' },
  { titulo: 'Las instrucciones', capa: 'Capa 2 · sesión 3', c: 'var(--t2)' },
  { titulo: 'Las herramientas', capa: 'Capa 4 · sesión 5', c: 'var(--t4)' },
  { titulo: 'La memoria y el contexto', capa: 'Capa 5 · sesión 6', c: 'var(--t5)' },
  { titulo: 'El ciclo de ejecución', capa: 'Capa 3 · esta sesión', c: 'var(--t3)' },
];

export function ArmarAgente({ paso = 0, final }) {
  const p = final ? 5 : paso;
  return (
    <div className="programa-cuerpo armar-agente">
      <div className="escena3d capas3d-envoltura" aria-label="Las cinco piezas de un agente, apiladas">
        <div className="capas3d agente3d">
          {PIEZAS.map((pz, i) => (
            <div key={pz.titulo} className={`capa ${i < p ? 'llegada' : 'por-llegar'}`} style={{ '--i': i, '--c': pz.c }} />
          ))}
        </div>
      </div>
      <ol className="piezas-agente">
        {PIEZAS.map((pz, i) => (
          <li key={pz.titulo} className={`${ver(i < p)} ${i === p - 1 && !final ? 'nueva' : ''}`} style={{ '--c': pz.c }}>
            <b>{pz.titulo}</b>
            <small>{pz.capa}</small>
          </li>
        ))}
      </ol>
      <Pie
        textos={[
          'Un agente se arma con cinco piezas. Cada una es una capa de tu proyecto.',
          'El modelo: el LLM que eligió tu grupo en la capa 1.',
          'Las instrucciones: el prompt de sistema y el esquema de la capa 2.',
          'Las herramientas: lo que el agente puede hacer. Se diseñan en la sesión 5.',
          'La memoria y el contexto: lo que sabe en cada paso. Es la sesión 6.',
          'El ciclo de ejecución: repite «decidir y actuar» hasta terminar. Es la capa de hoy.',
        ]}
        paso={p}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- el código de un agente */
const LINEAS_AGENTE = [
  { codigo: 'agente = create_agent(', pieza: null },
  { codigo: '    model="anthropic:claude-haiku-5-5",', pieza: 0, nota: 'el modelo · capa 1' },
  { codigo: '    system_prompt=INSTRUCCIONES,', pieza: 1, nota: 'las instrucciones · capa 2' },
  { codigo: '    tools=[version_instalada, ultima_version],', pieza: 2, nota: 'las herramientas · capa 4' },
  { codigo: '    checkpointer=InMemorySaver(),', pieza: 3, nota: 'la memoria · capa 5' },
  { codigo: ')', pieza: 4, nota: 'el ciclo lo arma create_agent · capa 3' },
];

function resaltarPython(linea) {
  const partes = [];
  const re = /("[^"]*")|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?=\()|(\b[A-Za-z_][A-Za-z_0-9]*\b)(?==)|([^"A-Za-z_]+|[A-Za-z_][A-Za-z_0-9]*)/g;
  let m;
  let i = 0;
  while ((m = re.exec(linea))) {
    if (m[1]) partes.push(<span key={i++} className="c-texto">{m[1]}</span>);
    else if (m[2]) partes.push(<span key={i++} className="c-funcion">{m[2]}</span>);
    else if (m[3]) partes.push(<span key={i++} className="c-clave">{m[3]}</span>);
    else partes.push(<span key={i++}>{m[4]}</span>);
  }
  return partes;
}
export { resaltarPython };

export function CodigoAgente({ paso = 0, final }) {
  const p = final ? 5 : paso;
  return (
    <div className="programa-cuerpo codigo-agente">
      <pre className="lp-codigo" aria-label="El código de un agente en seis líneas">
        {LINEAS_AGENTE.map((l, i) => {
          const activa = l.pieza !== null && l.pieza === p - 1 && !final;
          const vista = l.pieza !== null && (final || l.pieza < p);
          return (
            <div key={i} className={`lp-linea ${activa ? 'activa' : ''} ${p > 0 && !final ? 'atenuable' : ''} ${vista ? 'vista' : ''}`}>
              <span className="lp-numero">{i + 1}</span>
              <span className="lp-texto">{resaltarPython(l.codigo)}</span>
              {l.nota ? (
                <span className={`ca-nota ${ver(vista)}`} style={{ '--c': PIEZAS[l.pieza].c }}>
                  {l.nota}
                </span>
              ) : null}
            </div>
          );
        })}
      </pre>
    </div>
  );
}

/* ---------------------------------------------------------------- el grafo de create_agent */
export function GrafoAgente({ paso = 0, final, resaltar = '', compacto = false }) {
  useFuentes();
  const id = useIdSvg('punta-grafo');
  const p = final ? 1 : paso;
  const I = nodo(300, 46, 150, 54, 'pildora');
  const M = nodo(300, 170, 170, 74);
  const T = nodo(580, 300, 170, 74);
  const F = nodo(300, 420, 150, 54, 'pildora');
  const k = compacto ? 1.3 : 1;
  const luz = (x) => (resaltar.split(',').includes(x) ? 'acento nodo-encendido' : '');
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama grafo-agente" viewBox={compacto ? '120 0 640 470' : '0 0 880 470'} role="img" aria-label="El grafo de create_agent: inicio, model, tools y fin">
        <defs>
          <Punta id={id} />
        </defs>
        <Flecha de={I} a={M} idPunta={id} />
        <Flecha de={M} a={T} curva={-40} punteada rotulo="pidió herramientas" pxRotulo={k * 15} idPunta={id} clase={p >= 1 ? 'flecha-encendida' : ''} />
        <Flecha de={T} a={M} curva={-40} punteada rotulo="resultado" pxRotulo={k * 15} idPunta={id} clase={p >= 1 ? 'flecha-encendida' : ''} />
        <Flecha de={M} a={F} punteada rotulo="no pidió" pxRotulo={k * 15} idPunta={id} clase={p >= 1 ? 'flecha-encendida-2' : ''} />
        <Nodo n={I} titulo="__start__" px={k * 17} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
        <Nodo n={M} titulo="model" sub="llama al modelo" px={k * 22} pxSub={k * 14} clase={luz('model')} familia="Inter" />
        <Nodo n={T} titulo="tools" sub="corre las herramientas" px={k * 22} pxSub={k * 14} clase={luz('tools')} familia="Inter" />
        <Nodo n={F} titulo="__end__" px={k * 17} familia="Inter" pesoTitulo={600} clase="nodo-tenue" />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- la traza paso a paso */
const ROL = {
  usuario: { rotulo: 'Usuario', clase: 'rol-usuario' },
  modelo: { rotulo: 'Modelo', clase: 'rol-modelo' },
  herramienta: { rotulo: 'Herramienta', clase: 'rol-herramienta' },
  limite: { rotulo: 'Límite', clase: 'rol-limite' },
};

/* Los pasos de una traza: cada llamada al nodo model o al nodo tools. Varias herramientas seguidas son un paso. */
export const contarPasos = (ms) =>
  ms.filter((m) => m.nodo === 'model' || m.nodo === 'tools').filter((m, i, arr) => i === 0 || m.nodo === 'model' || arr[i - 1].nodo !== m.nodo).length;

function MensajeTraza({ m, nuevo }) {
  const r = m.nodo === 'middleware' ? ROL.limite : ROL[m.tipo] || ROL.modelo;
  const llamadas = m.llamadas && m.llamadas.length ? m.llamadas : null;
  return (
    <li className={`tz-mensaje ${r.clase} ${nuevo ? 'nuevo' : ''}`}>
      <span className="tz-rol">
        {r.rotulo}
        {m.tipo === 'herramienta' ? <em>{m.herramienta}</em> : null}
        {m.estado === 'error' ? <em className="tz-error">error</em> : null}
      </span>
      {llamadas ? (
        <span className="tz-llamada">
          pide: {llamadas.map((c) => <code key={c.nombre}>{`${c.nombre}(${Object.values(c.args).map((v) => `"${v}"`).join(', ')})`}</code>)}
        </span>
      ) : (
        <span className="tz-texto">{m.texto}</span>
      )}
    </li>
  );
}

export function TrazaPasoAPaso({ paso = 0, final, traza = 'dos_herramientas' }) {
  useFuentes();
  const t = TRAZAS[traza];
  const despues = t.mensajes.slice(1);
  const p = final ? despues.length : Math.min(paso, despues.length);
  const vistos = [t.mensajes[0], ...despues.slice(0, p)];
  const ultimo = p > 0 ? despues[p - 1] : null;
  const pasos = contarPasos(despues.slice(0, p));
  const llamadasHerr = despues.slice(0, p).filter((m) => m.tipo === 'herramienta').length;
  const modelos = despues.slice(0, p).filter((m) => m.tipo === 'modelo' && m.nodo === 'model');
  const entrada = modelos.reduce((s, m) => s + (m.tokens_entrada || 0), 0);
  const salida = modelos.reduce((s, m) => s + (m.tokens_salida || 0), 0);
  const tokUltima = modelos.length ? modelos[modelos.length - 1].tokens_entrada : null;
  const costoAcum = (entrada * AG.precios_usd_millon.entrada + salida * AG.precios_usd_millon.salida) / 1e6;
  return (
    <div className="programa-cuerpo traza-paso">
      <ol className="tz-lista" aria-live="polite">
        {vistos.map((m, i) => (
          <MensajeTraza key={i} m={m} nuevo={i === vistos.length - 1 && i > 0 && !final} />
        ))}
      </ol>
      <div className="tz-lado">
        <GrafoAgente resaltar={ultimo ? ultimo.nodo : ''} compacto />
        <div className="tz-contadores">
          <div><b>{pasos}</b><span>pasos</span></div>
          <div><b>{llamadasHerr}</b><span>llamadas a herramientas</span></div>
          <div><b>{tokUltima === null ? '—' : miles(tokUltima)}</b><span>tokens de entrada de la última llamada</span></div>
          <div><b>{usd(costoAcum, 6)}</b><span>costo acumulado</span></div>
        </div>
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">{p === 0 ? 'La traza empieza con el pedido del usuario. Cada clic agrega un mensaje.' : ultimo.tipo === 'herramienta' ? 'El nodo tools corrió la herramienta y devolvió su resultado.' : ultimo.llamadas && ultimo.llamadas.length ? 'El nodo model llamó al modelo. El modelo pidió una herramienta.' : 'El modelo respondió sin pedir herramientas: el agente termina.'}</p>
        <Ilustrativo texto={`${marcaTraza(t)} · tokens con o200k_base`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- los tokens crecen en cada paso */
export function TokensPorPaso({ paso = 0, final }) {
  const t = TRAZAS.dos_herramientas;
  const llamadas = t.mensajes.filter((m) => m.tipo === 'modelo' && m.nodo === 'model');
  const p = final ? llamadas.length : paso;
  const max = Math.max(...llamadas.map((m) => m.tokens_entrada));
  return (
    <div className="programa-cuerpo tokens-paso">
      <div className="tp-barras">
        {llamadas.map((m, i) => {
          const fijo = TOKENS_FIJOS;
          const conv = m.tokens_entrada - fijo;
          return (
            <div key={i} className={`tp-fila ${ver(i < p)}`}>
              <span className="tp-rotulo">Llamada {i + 1}</span>
              <div className="tp-pista">
                <div className="tp-fijo" style={{ width: `${(fijo / max) * 100}%` }} title="instrucciones y herramientas" />
                <div className="tp-conv" style={{ width: `${(conv / max) * 100}%` }} title="la conversación" />
              </div>
              <b>{miles(m.tokens_entrada)}</b>
            </div>
          );
        })}
      </div>
      <div className="tp-leyenda">
        <span className="l-fijo">Instrucciones y herramientas: {TOKENS_FIJOS} tokens en cada llamada</span>
        <span className="l-conv">La conversación: crece en cada paso</span>
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">Lo vimos en el bloque 3.2: la API no recuerda, y el agente reenvía toda la traza en cada llamada.</p>
        <Ilustrativo texto={`${marcaTraza(t)} · tokens con o200k_base`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- tres ciclos con paradas (break) */
const COLUMNAS = [
  { traza: 'sin_herramientas', titulo: 'Sin herramientas', resultado: 'Responde en un paso', clase: 'exito' },
  { traza: 'herramienta_falla', titulo: 'Una herramienta falla', resultado: 'Informa el error', clase: 'aviso' },
  { traza: 'bucle', titulo: 'Un bucle', resultado: 'El límite lo detiene', clase: 'alerta' },
];

export function TresTrazas({ paso = 0, final }) {
  const p = final ? 6 : paso;
  return (
    <div className="programa-cuerpo tres-trazas">
      {COLUMNAS.map((col, k) => {
        const t = TRAZAS[col.traza];
        const visible = p >= 2 * k + 1;
        const cierre = p >= 2 * k + 2;
        const mensajes = t.mensajes;
        return (
          <div key={col.traza} className={`tt-columna ${ver(visible)}`}>
            <h3>{col.titulo}</h3>
            <ol className="tz-lista mini">
              {mensajes.map((m, i) => (
                <MensajeTraza key={i} m={m} />
              ))}
            </ol>
            <div className={`tt-resultado ${col.clase} ${ver(cierre)}`}>
              <b>{col.resultado}</b>
              <span>
                {t.pasos} {t.pasos === 1 ? 'paso' : 'pasos'} · {t.llamadas_modelo} {t.llamadas_modelo === 1 ? 'llamada' : 'llamadas'} al modelo
              </span>
            </div>
          </div>
        );
      })}
      <div className="fila-marcas tt-pie">
        <p className="pie-programa">El error vuelve al modelo gracias a ToolErrorMiddleware. El bucle lo detiene ModelCallLimitMiddleware.</p>
        <Ilustrativo texto="Trazas simuladas · mensajes de error reales" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- lo que cuesta un bucle */
/* Dónde va el rótulo de cada punto, para que no toque la curva ni los ejes. */
const ROTULO_BUCLE = { 1: { dx: 12, dy: -50, ancla: 'start' }, 5: { dx: 14, dy: 22, ancla: 'start' }, 20: { dx: -14, dy: -4, ancla: 'end' } };
export function CostoBucle({ paso = 0, final }) {
  useFuentes();
  const B = CU.bucle;
  const p = final ? 4 : paso;
  const puntos = B.hasta_20;
  const W = 740;
  const H = 290;
  const x0 = 120;
  const y0 = 34;
  const maxC = puntos[puntos.length - 1].costo_acumulado_usd * 1.08;
  const X = (n) => x0 + ((n - 1) / 19) * W;
  const Y = (c) => y0 + H - (c / maxC) * H;
  const hasta = p >= 3 ? 20 : p >= 2 ? 5 : p >= 1 ? 1 : 0;
  const tramo = puntos.filter((q) => q.vueltas <= hasta);
  const d = tramo.map((q, i) => `${i ? 'L' : 'M'}${X(q.vueltas)} ${Y(q.costo_acumulado_usd)}`).join(' ');
  const marcas = [1, 5, 20].filter((n) => n <= hasta);
  const L = B.limite_create_agent;
  return (
    <div className="programa-cuerpo costo-bucle">
      <svg className="diagrama" viewBox="0 0 900 400" role="img" aria-label="El costo acumulado de un bucle, de 1 a 20 vueltas">
        <line x1={x0} y1={y0 + H} x2={x0 + W} y2={y0 + H} className="eje" />
        <line x1={x0} y1={y0} x2={x0} y2={y0 + H} className="eje" />
        {[1, 5, 10, 15, 20].map((n) => (
          <text key={n} x={X(n)} y={y0 + H + 24} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-suave">{n}</text>
        ))}
        <text x={x0 + W / 2} y={y0 + H + 54} textAnchor="middle" dominantBaseline="central" fontSize={16} className="t-suave">vueltas del bucle</text>
        {[0, 0.0005, 0.001].map((c) => (
          <text key={c} x={x0 - 12} y={Y(c)} textAnchor="end" dominantBaseline="central" fontSize={14} className="t-suave">{c === 0 ? '0' : c.toFixed(4)}</text>
        ))}
        <text x={22} y={y0 + H / 2} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-suave" transform={`rotate(-90 22 ${y0 + H / 2})`}>USD acumulados</text>
        {d ? <path d={d} className="linea-costo" fill="none" /> : null}
        {marcas.map((n) => {
          const q = puntos[n - 1];
          return (
            <g key={n}>
              <circle cx={X(n)} cy={Y(q.costo_acumulado_usd)} r={7} className="punto-costo" />
              <text x={X(n) + ROTULO_BUCLE[n].dx} y={Y(q.costo_acumulado_usd) + ROTULO_BUCLE[n].dy} textAnchor={ROTULO_BUCLE[n].ancla} dominantBaseline="central" fontSize={16} fontWeight={700} className="t-acento">
                {usd(q.costo_acumulado_usd, 6)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className={`cb-llamado tarjeta alerta ${ver(p >= 4)}`}>
        <b>Sin límite propio, create_agent se detiene a los {miles(L.pasos)} pasos.</b>
        <span>
          Son unas {miles(L.vueltas)} vueltas. La última llamada lleva {miles(L.tokens_entrada_ultima)} tokens, y la cuenta da unos{' '}
          <b>USD {L.costo_acumulado_usd.toFixed(0)}</b>.
        </span>
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">Cada vuelta reenvía la traza: {B.tokens_por_vuelta} tokens más que la anterior.</p>
        <Ilustrativo texto="Cuenta, no corrida · o200k_base · precios del Anexo G.1" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- demostración: el límite de pasos */
export function DemoLimite() {
  const B = CU.bucle;
  const [limite, setLimite] = useState(3);
  const cambiar = (d, e) => {
    setLimite((v) => Math.max(1, Math.min(20, v + d)));
    if (e && e.currentTarget) e.currentTarget.blur();
  };
  const q = B.hasta_20[limite - 1];
  return (
    <div className="programa-cuerpo demo-limite">
      <div className="dl-control">
        <button type="button" onClick={(e) => cambiar(-1, e)} aria-label="Bajar el límite">−</button>
        <div>
          <span>run_limit</span>
          <b>{limite}</b>
        </div>
        <button type="button" onClick={(e) => cambiar(1, e)} aria-label="Subir el límite">+</button>
      </div>
      <div className="dl-vueltas">
        {Array.from({ length: limite }, (_, i) => (
          <span key={i} className="dl-vuelta" title={`Vuelta ${i + 1}`}>{i + 1}</span>
        ))}
        <span className="dl-alto">Model call limits exceeded: run limit ({limite}/{limite})</span>
      </div>
      <div className="dl-cifras">
        <div><b>{limite}</b><span>llamadas al modelo</span></div>
        <div><b>{miles(q.tokens_entrada_ultima)}</b><span>tokens de la última llamada</span></div>
        <div><b>{usd(q.costo_acumulado_usd, 6)}</b><span>costo acumulado</span></div>
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">El mensaje del límite es real. El costo es una cuenta con los tokens de la traza en bucle.</p>
        <Ilustrativo texto="Cuenta, no corrida" />
      </div>
    </div>
  );
}

export { MENSAJES_REALES };
