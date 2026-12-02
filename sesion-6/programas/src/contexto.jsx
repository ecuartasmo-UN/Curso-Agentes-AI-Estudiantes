/* Los programas del bloque 6.1: qué sabe el agente en cada paso.
   - VentanaSeLlena: los tokens de cada paso de la conversación de soporte, por capa, con el umbral de 100 000.
   - CurvaU: la curva de Liu et al. (2024), con las cifras de sus tablas.
   - CuatroFallas: cuatro tarjetas que se voltean, con un ejemplo de FotoNube cada una.
   - Controles: la misma conversación con cada control, y la nota de cierre real.
   - DemoVentana: cuánto de la ventana ocupa un texto, contado aquí con gpt-tokenizer. */
import { miles, useFuentes, Pie, suave, ver } from './comun.jsx';
import { CAPAS, capa, PRECIOS, UMBRAL, VENTANA_HAIKU, costo, usd, marcaReal, PASOS, RESPUESTAS, DATOS_CLAVE, CIFRAS, C } from './datos.jsx';

const { useState } = React;

/* Una barra apilada de un paso: cada capa con su color, de abajo hacia arriba. */
function BarraApilada({ x, w, base, escala, paso, visible, quieto, orden = ['instrucciones', 'memoria', 'resumen', 'conversacion', 'resultados'] }) {
  let y = base;
  const partes = [];
  orden.forEach((id) => {
    const v = paso[id] || 0;
    if (!v) return;
    const h = Math.max(v * escala, 0);
    y -= h;
    partes.push(<rect key={id} x={x} y={y} width={w} height={Math.max(h, 0.6)} fill={capa(id).c} opacity={0.88} />);
  });
  return (
    <g style={{ opacity: visible ? 1 : 0, transition: quieto ? 'none' : 'opacity .5s ease' }}>{partes}</g>
  );
}

function Leyenda({ ids, x = 0, y = 0, px = 16 }) {
  let cx = x;
  return (
    <g>
      {ids.map((id) => {
        const c = capa(id);
        const g = (
          <g key={id} transform={`translate(${cx}, ${y})`}>
            <rect width={16} height={16} rx={4} fill={c.c} />
            <text x={24} y={8} dominantBaseline="central" fontSize={px} className="t-suave">{c.nombre}</text>
          </g>
        );
        cx += 24 + c.nombre.length * px * 0.56 + 26;
        return g;
      })}
    </g>
  );
}

/* ================================================================ La ventana se llena */
const CORTES = [0, 4, 12, 14, 15, 17]; // pasos visibles en cada clic
const PIE_VENTANA = [
  'La conversación de soporte del ticket T-4127, paso por paso. Cada barra es una llamada al modelo.',
  'Pasos 1 a 4: las instrucciones, la memoria, el pedido y la primera búsqueda en los registros.',
  'Pasos 5 a 12: la conversación crece poco. Los resultados de la herramienta pesan mucho más.',
  'Pasos 13 y 14: otra búsqueda. El contexto pasa de 20 000 tokens.',
  'Paso 15: la búsqueda amplia trae 3 000 líneas. El contexto salta y pasa de 100 000 tokens: toda la llamada cuesta cinco veces más.',
  'Pasos 16 y 17: cada llamada vuelve a enviar todo. La ventana de 1 millón no se llenó, pero el costo ya subió.',
];

export function VentanaSeLlena({ paso = 0, final, quieto }) {
  useFuentes();
  const p = final ? CORTES.length - 1 : paso;
  const n = CORTES[p];
  const pasos = PASOS.sin_control;
  const X0 = 92;
  const X1 = 860;
  const Y0 = 360;
  const YTOP = 40;
  const MAX = 140000;
  const escala = (Y0 - YTOP) / MAX;
  const banda = (X1 - X0) / pasos.length;
  const w = banda * 0.64;
  const actual = n > 0 ? pasos[n - 1] : null;
  const tokensActual = actual ? actual.total : 0;
  const costoActual = actual ? costo(actual.total, 60) : 0;
  const larga = tokensActual > UMBRAL;
  const real = RESPUESTAS.sin_control.tokens_ultima_llamada;
  const lineas = [0, 25000, 50000, 75000, 100000, 125000];
  // El medidor de la ventana completa: 1 millón de tokens
  const GX = 960;
  const GW = 64;
  const gAlto = Y0 - YTOP;
  const fraccion = Math.min(1, tokensActual / VENTANA_HAIKU);
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 420" role="img"
        aria-label="Barras apiladas de los tokens de cada paso de la conversación de soporte: instrucciones, memoria, conversación y resultados de herramientas. Una línea marca los 100 000 tokens; a la derecha, la ventana de 1 millón.">
        <Leyenda ids={['instrucciones', 'memoria', 'conversacion', 'resultados']} x={X0} y={6} />
        {lineas.map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={Y0 - v * escala} y2={Y0 - v * escala} className="guia" style={{ opacity: v === 0 ? 0.9 : 0.45 }} />
            <text x={X0 - 10} y={Y0 - v * escala} textAnchor="end" dominantBaseline="central" fontSize={14} className="t-tenue">
              {v === 0 ? '0' : `${miles(v / 1000)} mil`}
            </text>
          </g>
        ))}
        {/* El umbral de la tarifa larga de Claude Haiku 5.5 */}
        <line x1={X0} x2={X1} y1={Y0 - UMBRAL * escala} y2={Y0 - UMBRAL * escala} stroke="var(--aviso)" strokeWidth={larga ? 3.5 : 2}
          strokeDasharray="9 6" style={{ transition: quieto ? 'none' : 'stroke-width .4s ease' }} />
        <text x={X0 + 10} y={Y0 - UMBRAL * escala - 14} dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--aviso)">
          100 000 tokens: por encima, toda la llamada paga la tarifa larga (×5)
        </text>
        {pasos.map((ps, i) => (
          <g key={i}>
            <BarraApilada x={X0 + i * banda + (banda - w) / 2} w={w} base={Y0} escala={escala} paso={ps} visible={i < n} quieto={quieto} />
            <text x={X0 + i * banda + banda / 2} y={Y0 + 18} textAnchor="middle" dominantBaseline="central" fontSize={13} className="t-tenue">
              {i + 1}
            </text>
          </g>
        ))}
        <text x={(X0 + X1) / 2} y={Y0 + 42} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-suave">
          Paso: cada llamada al modelo
        </text>
        {actual ? (
          <text x={X0 + (n - 0.5) * banda} y={Y0 - actual.total * escala - 14} textAnchor="middle" dominantBaseline="central" fontSize={15}
            fontWeight={700} className="t-acento">
            {miles(actual.total)}
          </text>
        ) : null}
        {/* La ventana completa de Claude Haiku 5.5 */}
        <rect x={GX} y={YTOP} width={GW} height={gAlto} rx={10} fill="none" stroke="var(--acento)" strokeWidth={2.5} />
        <rect x={GX + 4} y={Y0 - 4 - fraccion * (gAlto - 8)} width={GW - 8} height={fraccion * (gAlto - 8)} rx={6}
          fill={suave('var(--acento)', 60)} style={{ transition: quieto ? 'none' : 'all .6s ease' }} />
        <text x={GX + GW / 2} y={YTOP - 18} textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} className="t-acento">
          Ventana: 1 millón
        </text>
        <text x={GX + GW + 12} y={Y0 - 4 - fraccion * (gAlto - 8)} dominantBaseline="central" fontSize={15} fontWeight={700} className="t-acento">
          {(fraccion * 100).toFixed(1)} %
        </text>
        <text x={GX + GW / 2} y={Y0 + 18} textAnchor="middle" dominantBaseline="central" fontSize={13} className="t-tenue">Claude Haiku 5.5</text>
      </svg>
      <div className="vl-contador">
        <span>{n > 0 ? <>Paso <b>{n}</b> de {pasos.length}</> : 'Sin pasos todavía'}</span>
        <span><b>{miles(tokensActual)}</b> tokens con o200k_base</span>
        <span className={larga ? 'texto-alerta' : ''}>
          Esta llamada: <b>{usd(costoActual)}</b>{larga ? ' · tarifa larga' : ''}
        </span>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_VENTANA} paso={p} />
        {p >= 5 ? (
          <span className="marca-real" title="La última llamada, enviada de verdad">
            Real: Claude contó {miles(real.entrada)} tokens · {usd(RESPUESTAS.sin_control.costo_usd)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ================================================================ La curva en U de Liu et al. (2024) */
const PIE_CURVA = [
  'El experimento: 20 documentos de Wikipedia, y solo uno trae la respuesta. Cambia la posición de ese documento.',
  'GPT-3.5-Turbo acierta más cuando el documento está al inicio o al final. En el medio, acierta menos.',
  'La línea punteada es el mismo modelo sin ningún documento. En las posiciones 10 y 15, le fue peor que sin documentos.',
  'Claude-1.3, otro modelo de 2023, muestra una curva más plana, pero con la misma forma.',
];

export function CurvaU({ paso = 0, final, quieto }) {
  useFuentes();
  const p = final ? 3 : paso;
  const L = CIFRAS.liu;
  const X0 = 110;
  const X1 = 860;
  const Y0 = 340;
  const YT = 40;
  const ymin = 40;
  const ymax = 80;
  const xDe = (pos) => X0 + ((pos - 1) / 19) * (X1 - X0);
  const yDe = (v) => Y0 - ((v - ymin) / (ymax - ymin)) * (Y0 - YT);
  const camino = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${xDe(L.posiciones[i])} ${yDe(v)}`).join(' ');
  const g = L.modelos[0];
  const c = L.modelos[1];
  const trans = quieto ? 'none' : 'opacity .6s ease';
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 400" role="img"
        aria-label="Exactitud según la posición del documento con la respuesta, entre 20 documentos. GPT-3.5-Turbo: 75.8 % en la posición 1, 53.8 % en la 10 y 63.2 % en la 20. Sin documentos: 56.1 %.">
        {[40, 50, 60, 70, 80].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={yDe(v)} y2={yDe(v)} className="guia" style={{ opacity: 0.45 }} />
            <text x={X0 - 12} y={yDe(v)} textAnchor="end" dominantBaseline="central" fontSize={15} className="t-tenue">{v} %</text>
          </g>
        ))}
        {L.posiciones.map((pos) => (
          <text key={pos} x={xDe(pos)} y={Y0 + 22} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-tenue">{pos}</text>
        ))}
        <text x={(X0 + X1) / 2} y={Y0 + 50} textAnchor="middle" dominantBaseline="central" fontSize={16} className="t-suave">
          Posición del documento que trae la respuesta, entre 20
        </text>
        {/* GPT-3.5-Turbo */}
        <g style={{ opacity: p >= 1 ? 1 : 0, transition: trans }}>
          <path d={camino(g.valores)} fill="none" stroke={g.c} strokeWidth={4} />
          {g.valores.map((v, i) => {
            const abajo = v < g.sinDocumentos;
            return (
              <g key={i}>
                <circle cx={xDe(L.posiciones[i])} cy={yDe(v)} r={8} fill={g.c} />
                <text x={xDe(L.posiciones[i])} y={yDe(v) + (abajo ? 24 : -22)} textAnchor="middle" dominantBaseline="central" fontSize={16}
                  fontWeight={700} fill={g.c}>
                  {v}
                </text>
              </g>
            );
          })}
          <text x={X1 + 18} y={yDe(g.valores[4])} dominantBaseline="central" fontSize={17} fontWeight={700} fill={g.c}>{g.nombre}</text>
        </g>
        {/* Sin documentos */}
        <g style={{ opacity: p >= 2 ? 1 : 0, transition: trans }}>
          <line x1={X0} x2={X1} y1={yDe(g.sinDocumentos)} y2={yDe(g.sinDocumentos)} stroke={g.c} strokeWidth={2.5} strokeDasharray="10 7" />
          <text x={X1 + 18} y={yDe(g.sinDocumentos) + 2} dominantBaseline="central" fontSize={15} className="t-suave">sin documentos: {g.sinDocumentos}</text>
          {g.valores.map((v, i) => (v < g.sinDocumentos ? (
            <circle key={i} cx={xDe(L.posiciones[i])} cy={yDe(v)} r={16} fill="none" stroke="var(--alerta)" strokeWidth={3} />
          ) : null))}
          <text x={(xDe(10) + xDe(15)) / 2} y={yDe(46.5)} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} fill="var(--alerta)">
            en el medio, peor que sin documentos
          </text>
        </g>
        {/* Claude-1.3 */}
        <g style={{ opacity: p >= 3 ? 1 : 0, transition: trans }}>
          <path d={camino(c.valores)} fill="none" stroke={c.c} strokeWidth={3.5} strokeDasharray="2 0" />
          {c.valores.map((v, i) => (
            <circle key={i} cx={xDe(L.posiciones[i])} cy={yDe(v)} r={6.5} fill={c.c} />
          ))}
          <text x={X1 + 18} y={yDe(c.valores[4]) - 2} dominantBaseline="central" fontSize={17} fontWeight={700} fill={c.c}>{c.nombre}</text>
        </g>
      </svg>
      <div className="fila-marcas">
        <Pie textos={PIE_CURVA} paso={p} />
      </div>
    </div>
  );
}

/* ================================================================ Cuatro fallas */
const FALLAS = [
  {
    nombre: 'Envenenamiento',
    def: 'Un error entra al contexto, y el agente lo repite en los pasos siguientes.',
    ejemplo: 'Un resumen anota mal el ticket: T-4172 en vez de T-4127. Desde ahí, cada respuesta repite el número equivocado.',
    marca: 'Ilustrativo',
  },
  {
    nombre: 'Distracción',
    def: 'El contexto crece tanto que el modelo se apoya en él y deja de lado lo que aprendió.',
    ejemplo: 'La búsqueda trae las 3 000 líneas del registro. El agente repite búsquedas viejas en vez de escribir la nota de cierre.',
    marca: 'Ilustrativo',
  },
  {
    nombre: 'Confusión',
    def: 'Información o herramientas que sobran desvían la respuesta.',
    ejemplo: 'La memoria del equipo dice «versión 4.2». Sin el inicio de la conversación, el agente la tomó como la versión del ticket, que es la 4.2.1.',
    marca: 'Real · al recortar',
  },
  {
    nombre: 'Choque',
    def: 'Dos partes del contexto se contradicen.',
    ejemplo: 'La guía rápida dice que un token de acceso dura 24 horas. La página de autenticación dice 60 minutos.',
    marca: 'Ilustrativo',
  },
];

export function CuatroFallas({ paso = 0, final }) {
  const p = final ? 4 : paso;
  return (
    <div className="programa-cuerpo">
      <div className="fallas-rejilla">
        {FALLAS.map((f, i) => (
          <div key={f.nombre} className={`falla ${p > i ? 'volteada' : ''}`}>
            <div className="falla-giro">
              <div className="falla-frente">
                <span className="n">{i + 1}</span>
                <h3>{f.nombre}</h3>
                <p>{f.def}</p>
              </div>
              <div className="falla-dorso">
                <h4>{f.nombre} · en FotoNube</h4>
                <p>{f.ejemplo}</p>
                <span className={f.marca.startsWith('Real') ? 'marca-real' : 'marca-ilustrativo'}>{f.marca}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="pie-programa" style={{ marginTop: 10, fontSize: 15 }}>
        Definiciones: LangChain (2025), <em>Context Engineering</em>, que retoma a Breunig (2025), <em>How Long Contexts Fail</em>.
        FotoNube es ficticia.
      </p>
    </div>
  );
}

/* ================================================================ Recortar, resumir, limitar */
const FILAS = [
  { id: 'sin_control', nombre: 'Sin control', detalle: 'toda la conversación', pasos: 'sin_control' },
  { id: 'recortar', nombre: 'Recortar', detalle: 'los últimos 8 mensajes', pasos: 'recortar' },
  { id: 'resumir_por_defecto', nombre: 'Resumir', detalle: 'con los valores por defecto', pasos: 'resumir' },
  { id: 'resumir_toda_la_conversacion', nombre: 'Resumir', detalle: 'leyendo toda la conversación', pasos: 'resumir' },
  { id: 'limitar', nombre: 'Limitar', detalle: '20 líneas por búsqueda; borra resultados viejos', pasos: 'limitar' },
];
const PIE_CONTROLES = [
  'La misma conversación, con cada control. Al final, el equipo pide la nota de cierre: el ticket, la versión y el error.',
  'Sin control: la nota es correcta, pero la última llamada envía todo. Claude contó más de 167 000 tokens.',
  'Recortar quita lo viejo: se perdieron el ticket y la versión. El resultado enorme, que era reciente, siguió ahí.',
  'Resumir con los valores por defecto: el resumen solo lee los últimos 4 000 tokens. Ahí no había un mensaje del usuario, y no hubo resumen.',
  'Resumir leyendo toda la conversación: el resumen conserva los datos clave. Pero leerla costó lo mismo que no resumir.',
  'Limitar los resultados: la nota es correcta y la llamada cuesta cien veces menos.',
];

function Barritas({ serie, max }) {
  const W = 300;
  const H = 54;
  const banda = W / serie.length;
  return (
    <svg className="ct-barras" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <line x1={0} x2={W} y1={H - (UMBRAL / max) * H} y2={H - (UMBRAL / max) * H} stroke="var(--aviso)" strokeWidth={1.2} strokeDasharray="4 3" />
      {serie.map((ps, i) => {
        const h = Math.max(1, (ps.total / max) * H);
        return <rect key={i} x={i * banda + banda * 0.15} y={H - h} width={banda * 0.7} height={h} rx={1.5} fill={ps.total > UMBRAL ? 'var(--aviso)' : 'var(--acento)'} />;
      })}
    </svg>
  );
}

export function Controles({ paso = 0, final }) {
  const p = final ? FILAS.length : paso;
  const max = 120000;
  const activa = p > 0 ? FILAS[Math.min(p, FILAS.length) - 1] : null;
  const r = activa ? RESPUESTAS[activa.id] : null;
  return (
    <div className="programa-cuerpo">
      <div className="ct-tabla" role="table" aria-label="Cada control: tokens por paso, la última llamada real y si la nota conserva los datos clave">
        <div className="ct-encabezado" role="row">
          <span>Control</span>
          <span>Tokens de cada paso (o200k_base)</span>
          <span>Última llamada real</span>
          <span>¿Conserva los datos clave?</span>
        </div>
        {FILAS.map((f, i) => {
          const rr = RESPUESTAS[f.id];
          const ult = rr.tokens_ultima_llamada;
          const varias = rr.llamadas.length > 1;
          return (
            <div key={f.id} role="row" className={`ct-fila ${ver(p > i)} ${activa && activa.id === f.id ? 'ct-activa' : ''}`}>
              <div className="ct-nombre"><b>{f.nombre}</b><span>{f.detalle}</span></div>
              <Barritas serie={PASOS[f.pasos]} max={max} />
              <div className="ct-llamada">
                <b>{miles(ult.entrada)}</b> tokens{varias ? <small> (y el resumen: {miles(rr.llamadas[0].entrada)})</small> : null}
                <span>{usd(rr.costo_usd)}</span>
              </div>
              <div className="ct-datos">
                {DATOS_CLAVE.map((d) => (
                  <span key={d} className={rr.conserva[d] ? 'ok' : 'no'}>{rr.conserva[d] ? '✓' : '✗'} {d}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className={`ct-nota ${ver(!!r)}`}>
        {r ? (
          <>
            <b>Nota de cierre real · {activa.nombre.toLowerCase()} {activa.detalle}:</b>{' '}
            {activa.id === 'resumir_por_defecto'
              ? <>«{r.nota}» El resumen que dejó LangChain: «{r.resumen}»</>
              : <>«{r.nota.length > 230 ? `${r.nota.slice(0, 227)}…` : r.nota}»</>}
          </>
        ) : null}
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_CONTROLES} paso={p} />
        <span className="marca-real">{marcaReal()}</span>
      </div>
    </div>
  );
}

/* ================================================================ Demostración: cuánto ocupa un texto */
export function DemoVentana() {
  const [texto, setTexto] = useState('');
  const tok = window.GPTTokenizer_o200k_base;
  const n = tok && texto ? tok.encode(texto).length : 0;
  const fraccion = n / VENTANA_HAIKU;
  const larga = n > UMBRAL;
  const soltar = (e) => e && e.currentTarget && e.currentTarget.blur();
  return (
    <div className="programa-cuerpo demo-ventana">
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Pega aquí un texto: un correo, un registro o un documento."
        aria-label="Texto para contar sus tokens" />
      <div className="dv-cifras">
        <div><b>{miles(n)}</b><span>tokens con o200k_base, contados aquí con gpt-tokenizer</span></div>
        <div><b>{(fraccion * 100).toFixed(fraccion < 0.001 && n ? 4 : 2)} %</b><span>de la ventana de 1 millón de Claude Haiku 5.5</span></div>
        <div className={larga ? 'texto-alerta' : ''}><b>{usd(costo(n, 300))}</b><span>una llamada con ese texto y 300 tokens de salida{larga ? ': tarifa larga' : ''}</span></div>
      </div>
      <div className="dv-barra" aria-hidden="true"><div style={{ width: `${Math.min(100, fraccion * 100)}%` }} /></div>
      <div className="dv-controles">
        <button type="button" onClick={(e) => { setTexto(''); soltar(e); }}>Borrar</button>
        <span className="chico texto-suave">Claude cuenta con su propio tokenizer: en la conversación de soporte, 1.43 veces más que o200k_base.</span>
      </div>
    </div>
  );
}
