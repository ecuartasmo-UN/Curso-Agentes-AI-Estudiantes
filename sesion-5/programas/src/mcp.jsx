/* Los programas del bloque 5.2: conectar el agente con otros sistemas por MCP.
   - MuchosConectores: de una línea por cada par de aplicación y sistema, a un estándar común.
   - ArquitecturaMcp: el anfitrión, sus clientes y los servidores. Con oficial=true, el diagrama oficial redibujado.
   - LlamadaMcp: los mensajes JSON-RPC reales entre el cliente y el servidor FastMCP, recortados a seis líneas.
   - TableroPermisos: las herramientas del servidor, su permiso, su riesgo y el modo de solo lectura.
   - PruebasCapa4: la cuadrícula de pruebas de la capa 4.
   Los mensajes salen de ejemplos/mcp_s5.py: un servidor local, sin red. */
import { ancho, useFuentes, useIdSvg, Ilustrativo, Pie, ver } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip } from './grafo.jsx';
import { M, REGISTRO, HERRAMIENTAS_MCP, marcaMcp, llamadaTexto } from './datos.jsx';
import { MarcaReal } from './herramientas.jsx';

/* ================================================================ De muchos conectores a un estándar */
const APPS = ['Claude', 'ChatGPT', 'VS Code', 'Gemini CLI', 'Tu agente'];
const SISTEMAS = ['GitHub', 'Tickets', 'Despliegues', 'Correo', 'Calendario', 'Base de datos'];
const PIE_CONECTORES = [
  'Cada aplicación de IA necesita hablar con cada sistema.',
  'Paso 1. Tres aplicaciones y cuatro sistemas: doce conectores, cada uno escrito aparte.',
  'Paso 2. Con cinco aplicaciones y seis sistemas, los conectores suben a treinta.',
  'Paso 3. Con un estándar común, cada aplicación y cada sistema se conectan una sola vez: once conexiones.',
];

function Pastilla({ x, y, texto, lado, clase = '' }) {
  const w = Math.max(120, ancho(texto, 19, 700) + 34);
  return (
    <g className={`nodo ${clase}`}>
      <rect x={lado === 'izq' ? x - w : x} y={y - 22} width={w} height={44} rx={22} />
      <text x={lado === 'izq' ? x - w / 2 : x + w / 2} y={y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={700} className="t-titulo">
        {texto}
      </text>
    </g>
  );
}

export function MuchosConectores({ paso = 0, final, quieto }) {
  useFuentes();
  const p = final ? 3 : paso;
  const nApps = p >= 2 ? 5 : 3;
  const nSis = p >= 2 ? 6 : 4;
  const yApp = (i, n) => 232 + (i - (n - 1) / 2) * 68;
  const xA = 300; // borde derecho de las aplicaciones
  const xS = 860; // borde izquierdo de los sistemas
  const hub = { x: 580, y: 232 };
  const directas = [];
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) {
      const vis = p >= 1 && p < 3 && i < nApps && j < nSis;
      directas.push(<path key={`${i}-${j}`} d={`M${xA} ${yApp(i, nApps)} L${xS} ${yApp(j, nSis)}`}
        className={`mc-linea ${vis ? 'visible' : ''}`} />);
    }
  }
  const cuenta = p >= 3 ? '5 + 6 = 11 conexiones' : p >= 2 ? '5 × 6 = 30 conectores' : p >= 1 ? '3 × 4 = 12 conectores' : '';
  return (
    <div className="programa-cuerpo muchos-conectores">
      <svg className="diagrama" viewBox="0 0 1160 450" role="img"
        aria-label="Aplicaciones de IA a la izquierda y sistemas a la derecha. Sin un estándar, cada par necesita un conector; con MCP, todos pasan por un mismo protocolo">
        <text x={170} y={18} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} className="t-acento">Aplicaciones de IA</text>
        <text x={990} y={18} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} className="t-acento-2">Sistemas</text>
        <g>{directas}</g>
        {APPS.map((a, i) => (
          <path key={`h${a}`} d={`M${xA} ${yApp(i, 5)} L${hub.x - 70} ${hub.y}`} className={`mc-linea hub ${p >= 3 ? 'visible' : ''}`} />
        ))}
        {SISTEMAS.map((s, j) => (
          <path key={`h${s}`} d={`M${hub.x + 70} ${hub.y} L${xS} ${yApp(j, 6)}`} className={`mc-linea hub ${p >= 3 ? 'visible' : ''}`} />
        ))}
        <g className={`nodo acento mc-hub ${p >= 3 ? 'visible' : ''}`}>
          <rect x={hub.x - 70} y={hub.y - 34} width={140} height={68} rx={18} />
          <text x={hub.x} y={hub.y} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={700} className="t-titulo">MCP</text>
        </g>
        {APPS.map((a, i) => (
          <g key={a} className={`mc-extremo ${i < nApps ? 'visible' : ''}`}>
            <Pastilla x={xA} y={yApp(i, i < nApps ? nApps : 5)} texto={a} lado="izq" clase="acento" />
          </g>
        ))}
        {SISTEMAS.map((s, j) => (
          <g key={s} className={`mc-extremo ${j < nSis ? 'visible' : ''}`}>
            <Pastilla x={xS} y={yApp(j, j < nSis ? nSis : 6)} texto={s} lado="der" clase="acento-2" />
          </g>
        ))}
        {cuenta ? <Chip x={580} y={430} texto={cuenta} px={17} clase={p >= 3 ? 'chip-acento' : ''} /> : null}
      </svg>
      <Pie textos={PIE_CONECTORES} paso={p} />
    </div>
  );
}

/* ================================================================ La arquitectura de MCP */
const PIE_ARQ = [
  'El anfitrión es la aplicación de IA. Adentro tiene un cliente MCP por cada servidor.',
  'Paso 1. El anfitrión crea un cliente por cada servidor al que se conecta.',
  'Paso 2. Cada cliente tiene una conexión dedicada con su servidor: local, por stdio, o remota, por HTTP.',
];

export function ArquitecturaMcp({ paso = 0, final, oficial = false }) {
  useFuentes();
  const idP = useIdSvg('punta-arq');
  const p = final || oficial ? 2 : paso;
  const clientes = oficial ? ['Cliente MCP 1', 'Cliente MCP 2', 'Cliente MCP 3', 'Cliente MCP 4'] : ['Cliente MCP 1', 'Cliente MCP 2'];
  const servidores = oficial
    ? [{ t: 'Servidor A · local', s: 'por ejemplo, archivos' }, { t: 'Servidor B · local', s: 'por ejemplo, una base de datos' }, { t: 'Servidor C · remoto', s: 'por ejemplo, Sentry' }]
    : [{ t: 'mesa-de-ayuda', s: 'local · FastMCP · tickets ficticios' }, { t: 'GitHub MCP Server', s: 'remoto · lo mantiene GitHub' }];
  const conexiones = oficial ? [[0, 0], [1, 1], [2, 2], [3, 2]] : [[0, 0], [1, 1]];
  const transporte = oficial ? ['conexión dedicada', 'conexión dedicada', 'conexión dedicada', 'conexión dedicada'] : ['stdio o en memoria', 'HTTP'];
  const altoCliente = 64;
  const yCli = (i) => 110 + i * (oficial ? 78 : 120) + (oficial ? 0 : 30);
  const ySrv = (j) => (oficial ? 110 + j * 104 + 20 : yCli(j));
  const nCli = clientes.map((_, i) => nodo(330, yCli(i), 230, altoCliente));
  const nSrv = servidores.map((_, j) => nodo(890, ySrv(j), 330, 84));
  const altoAnf = oficial ? 380 : 330;
  return (
    <div className="programa-cuerpo arquitectura-mcp">
      <svg className="diagrama" viewBox={oficial ? '40 20 1100 410' : '0 0 1160 450'} role="img"
        aria-label="Un anfitrión con varios clientes MCP. Cada cliente se conecta con un servidor MCP, local o remoto">
        <defs>
          <Punta id={idP} />
        </defs>
        <g className="nodo acento">
          <rect x={60} y={40} width={540} height={altoAnf} rx={26} className="anfitrion" />
        </g>
        <text x={330} y={72} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={700} className="t-titulo t-acento">
          {oficial ? 'Anfitrión: la aplicación de IA' : 'Anfitrión: tu agente, con LangChain'}
        </text>
        <g className={ver(p >= 1)}>
          {clientes.map((c, i) => (
            <Nodo key={c} n={nCli[i]} titulo={c} sub={oficial ? null : 'MCPAdapter'} px={20} pxSub={14} clase="acento-2" />
          ))}
        </g>
        <g className={ver(p >= 2)}>
          {conexiones.map(([i, j], k) => (
            <Flecha key={k} de={nCli[i]} a={nSrv[j]} rotulo={transporte[k]} idPunta={idP} pxRotulo={14} />
          ))}
          {servidores.map((s, j) => (
            <Nodo key={s.t} n={nSrv[j]} titulo={s.t} sub={s.s} px={20} pxSub={14} />
          ))}
        </g>
      </svg>
      {oficial ? null : <Pie textos={PIE_ARQ} paso={p} />}
    </div>
  );
}

/* ================================================================ Una llamada por MCP */
const PIE_MCP = [
  'Tres actores: el anfitrión, con el modelo; el cliente MCP; y el servidor de la mesa de ayuda. Cada clic es un paso.',
  'Paso 1. server/discover: el cliente pregunta qué versión y qué capacidades tiene el servidor. Desde 2026-07-28 ya no hay initialize.',
  'Paso 2. tools/list: el servidor devuelve sus herramientas, con su nombre, su descripción, su esquema y sus anotaciones.',
  'Paso 3. El modelo decide una llamada, como en el bloque 5.1. El cliente la convierte en un mensaje MCP.',
  'Paso 4. tools/call: el cliente envía el nombre de la herramienta y sus argumentos.',
  'Paso 5. Vuelve el resultado. Si la herramienta falla, vuelve con isError: true, y el modelo lo informa.',
];

const META = 'io.modelcontextprotocol/';
const corto = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
const j = (v) => JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "');

/* Los mensajes reales, recortados a seis líneas como máximo. Se arman con el registro capturado. */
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
        `   "${META}clientCapabilities": {…}}}}`,
      ],
      respuesta: [
        `{"jsonrpc": "2.0", "id": ${discR.id}, "result": {`,
        `  "supportedVersions": ${j(discR.result.supportedVersions)},`,
        `  "capabilities": {"tools": ${j(discR.result.capabilities.tools)}, "resources": {…}, "prompts": {…}},`,
        `  "_meta": {"${META}serverInfo": ${j(discR.result._meta[`${META}serverInfo`])}}}}`,
      ],
    },
    2: {
      pedido: [`{"jsonrpc": "2.0", "id": ${list.id}, "method": "${list.method}", "params": {"_meta": {…}}}`],
      respuesta: [
        `{"jsonrpc": "2.0", "id": ${listR.id}, "result": {"tools": [`,
        `  {"name": "${t0.name}", "description": "${corto(t0.description, 40)}",`,
        `   "inputSchema": {"type": "object", "properties": {"texto": {…}, "estado": {…}}},`,
        `   "annotations": ${j(t0.annotations)}},`,
        `  ${tools.slice(1).map((t) => `{"name": "${t.name}", …}`).join(', ')}]}}`,
      ],
    },
    4: {
      pedido: [
        `{"jsonrpc": "2.0", "id": ${call.id}, "method": "${call.method}",`,
        ` "params": {"name": "${call.params.name}",`,
        `   "arguments": ${j(call.params.arguments)},`,
        `   "_meta": {"${META}protocolVersion": "${call.params._meta[`${META}protocolVersion`]}", …}}}`,
      ],
    },
    5: {
      respuesta: [
        `{"jsonrpc": "2.0", "id": ${callR.id}, "result": {`,
        `  "content": [{"type": "text", "text": "${corto(callR.result.content[0].text.split('\n')[0], 44)}"}],`,
        `  "isError": ${callR.result.isError}}}`,
      ],
      error: [
        `{"jsonrpc": "2.0", "id": ${call2R.id}, "result": {`,
        `  "content": [{"type": "text", "text": "${corto(call2R.result.content[0].text, 44)}"}],`,
        `  "isError": ${call2R.result.isError}}}`,
      ],
      pedidoError: `tools/call · ${call2.params.name}(${Object.entries(call2.params.arguments).map(([k, v]) => `${k}="${v}"`).join(', ')})`,
    },
  };
}

const CARRILES_MCP = [
  { id: 'anfitrion', nombre: 'Anfitrión', sub: 'el agente y su modelo', x: 70 },
  { id: 'cliente', nombre: 'Cliente MCP', sub: 'MCPAdapter', x: 250 },
  { id: 'servidor', nombre: 'Servidor MCP', sub: 'mesa-de-ayuda', x: 430 },
];
const FLECHAS_MCP = [
  { paso: 1, de: 'cliente', a: 'servidor', rotulo: 'server/discover', y: 118 },
  { paso: 1, de: 'servidor', a: 'cliente', rotulo: 'versión y capacidades', y: 150 },
  { paso: 2, de: 'cliente', a: 'servidor', rotulo: 'tools/list', y: 196 },
  { paso: 2, de: 'servidor', a: 'cliente', rotulo: 'tres herramientas', y: 228 },
  { paso: 3, de: 'anfitrion', a: 'cliente', rotulo: 'el modelo pide una', y: 274 },
  { paso: 4, de: 'cliente', a: 'servidor', rotulo: 'tools/call', y: 320 },
  { paso: 5, de: 'servidor', a: 'cliente', rotulo: 'resultado o error', y: 352 },
  { paso: 5, de: 'cliente', a: 'anfitrion', rotulo: 'mensaje de herramienta', y: 384 },
];

function Bloque({ titulo, lineas, clase = '' }) {
  return (
    <div className={`lm-bloque ${clase}`}>
      <h4>{titulo}</h4>
      <pre>{lineas.join('\n')}</pre>
    </div>
  );
}

export function LlamadaMcp({ paso = 0, final }) {
  useFuentes();
  const idP = useIdSvg('punta-mcp');
  const p = final ? 5 : paso;
  const X = Object.fromEntries(CARRILES_MCP.map((c) => [c.id, c.x]));
  const m = mensajesMcp();
  const traza = M.traza_leer.mensajes;
  const llamada = traza.find((x) => x.tipo === 'ai' && x.llamadas && x.llamadas.length).llamadas[0];
  let inspector = <p className="lm-vacio">Cada clic muestra el mensaje real de su paso.</p>;
  if (p === 1) inspector = <><Bloque titulo="Cliente → servidor" lineas={m[1].pedido} /><Bloque titulo="Servidor → cliente" lineas={m[1].respuesta} /></>;
  if (p === 2) inspector = <><Bloque titulo="Cliente → servidor" lineas={m[2].pedido} /><Bloque titulo="Servidor → cliente" lineas={m[2].respuesta} /></>;
  if (p === 3) inspector = (
    <div className="lm-bloque modelo">
      <h4>El modelo, en el anfitrión</h4>
      <pre>{`tool_calls: [${llamadaTexto(llamada)}]`}</pre>
      <p className="chico texto-suave">El modelo solo ve herramientas de LangChain. MCPAdapter las creó a partir de tools/list.</p>
    </div>
  );
  if (p === 4) inspector = <Bloque titulo="Cliente → servidor" lineas={m[4].pedido} />;
  if (p >= 5) inspector = (
    <>
      <Bloque titulo="Servidor → cliente: resultado" lineas={m[5].respuesta} />
      <Bloque titulo="Otro pedido, con un ticket que no existe: servidor → cliente" lineas={m[5].error} clase="error" />
    </>
  );
  return (
    <div className="programa-cuerpo llamada-mcp">
      <svg className="diagrama lm-carriles" viewBox="0 0 500 410" role="img" aria-label="El anfitrión, el cliente MCP y el servidor MCP, con los mensajes de cada paso">
        <defs>
          <Punta id={idP} />
        </defs>
        {CARRILES_MCP.map((c) => (
          <g key={c.id}>
            <line x1={c.x} y1={78} x2={c.x} y2={400} className="guia" />
            <g className={`nodo ${c.id === 'anfitrion' ? 'acento' : c.id === 'cliente' ? 'acento-2' : ''}`}>
              <rect x={c.x - 78} y={10} width={156} height={62} rx={14} />
            </g>
            <text x={c.x} y={32} textAnchor="middle" dominantBaseline="central" fontSize={17} fontWeight={700} className="t-titulo">{c.nombre}</text>
            <text x={c.x} y={54} textAnchor="middle" dominantBaseline="central" fontSize={13} className="t-suave">{c.sub}</text>
          </g>
        ))}
        {FLECHAS_MCP.map((f, i) => {
          const x1 = X[f.de];
          const x2 = X[f.a];
          const dir = Math.sign(x2 - x1);
          const vis = p >= f.paso;
          const actual = p === f.paso;
          const anchoR = ancho(f.rotulo, 13, 600) + 14;
          return (
            <g key={i} className={`flecha ${ver(vis)} ${actual ? 'flecha-encendida' : ''}`}>
              <path d={`M${x1 + dir * 4} ${f.y} L${x2 - dir * 6} ${f.y}`} className="arista" markerEnd={`url(#${actual ? `${idP}-a` : idP})`} fill="none" />
              <g className="rotulo-flecha">
                <rect x={(x1 + x2) / 2 - anchoR / 2} y={f.y - 25} width={anchoR} height={20} rx={10} />
                <text x={(x1 + x2) / 2} y={f.y - 15} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={600}>{f.rotulo}</text>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="lm-inspector" aria-live="polite">{inspector}</div>
      <div className="fila-marcas lm-pie">
        <Pie textos={PIE_MCP} paso={p} />
        <MarcaReal texto={`Mensajes reales · FastMCP ${M.versiones.fastmcp} · ${marcaMcp()}`} />
      </div>
    </div>
  );
}

/* ================================================================ El tablero de permisos */
const PIE_TABLERO = [
  'Las herramientas del servidor de la mesa de ayuda, con su permiso y su nivel de riesgo.',
  'Paso 1. Una herramienta de lectura y dos de escritura. El color marca el riesgo.',
  'Paso 2. Modo de solo lectura: las herramientas de escritura desaparecen de lo que ve el agente.',
  'Paso 3. Llega un pedido que exige escribir.',
  'Paso 4. El agente no puede: no tiene esa herramienta, y lo informa.',
  'Paso 5. Con permiso, el modelo propone la llamada. En un agente real esperaría una aprobación humana: es tema de la sesión 7.',
];

export function TableroPermisos({ paso = 0, final }) {
  useFuentes();
  const p = final ? 5 : paso;
  const soloLectura = p >= 2 && p < 5;
  const visibles = HERRAMIENTAS_MCP.filter((h) => !soloLectura || M.solo_lectura.includes(h.nombre));
  const respuesta = M.traza_solo_lectura.mensajes.filter((x) => x.tipo === 'ai').pop();
  const propuesta = M.propuesta_escritura.llamadas[0];
  return (
    <div className="programa-cuerpo tablero-permisos">
      <div className="tp-columnas">
        <div className="tp-servidor">
          <h4>Servidor mesa-de-ayuda</h4>
          {HERRAMIENTAS_MCP.map((h) => {
            const oculta = soloLectura && !M.solo_lectura.includes(h.nombre);
            return (
              <div key={h.nombre} className={`tp-tarjeta riesgo-${h.riesgo} ${ver(p >= 1)} ${oculta ? 'oculta' : ''}`}>
                <code>{h.nombre}</code>
                <span className="tp-insignias">
                  <span className={`tp-permiso ${h.permiso}`}>{h.permiso}</span>
                  <span className="tp-riesgo">riesgo {h.riesgo}</span>
                </span>
                <small>{h.razon}</small>
                <small className="tp-anotaciones">{Object.entries(h.anotaciones).filter(([k]) => k !== 'open_world_hint').map(([k, v]) => `${k}: ${v}`).join(' · ')}</small>
              </div>
            );
          })}
        </div>
        <div className="tp-agente">
          <h4>Lo que ve el agente {soloLectura ? <span className="tp-modo">solo lectura</span> : null}</h4>
          <div className={`tp-vistas ${ver(p >= 1)}`}>
            {visibles.map((h) => <span key={h.nombre} className={`tp-vista riesgo-${h.riesgo}`}>{h.nombre}</span>)}
          </div>
          <p className={`dd-pedido tp-pedido ${ver(p >= 3)}`}><b>Pedido</b>«{M.propuesta_escritura.pedido}»</p>
          <div className={`tt-resultado aviso tp-respuesta ${ver(p >= 4)}`}>
            <b>Modo de solo lectura: el agente responde</b>
            <span>«{respuesta ? respuesta.texto : ''}»</span>
          </div>
          <div className={`tt-resultado tp-propuesta ${ver(p >= 5)}`}>
            <b>Con permiso de escritura: el modelo propone</b>
            <code>{llamadaTexto(propuesta)}</code>
            <span className="tp-espera">Esperaría una aprobación humana · sesión 7. No se ejecutó.</span>
          </div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_TABLERO} paso={p} />
        <MarcaReal texto={marcaMcp()} />
      </div>
    </div>
  );
}

/* ================================================================ Las pruebas de la capa 4 */
const PIE_PRUEBAS4 = [
  'Las pruebas de la capa 4 se arman como una cuadrícula. Cada clic agrega una fila.',
  'Fila 1. La elección y los argumentos, en los casos del grupo: ¿eligió la herramienta esperada, con los argumentos esperados?',
  'Fila 2. Una falla simulada por cada herramienta: un error, una demora o datos inesperados. ¿El agente informa sin inventar?',
  'Fila 3. El bloqueo de escritura: sin permiso, ninguna herramienta de escritura se llama.',
  'Fila 4. Cada prueba queda en la tabla de resultados, con las columnas del Anexo J.7 que necesita.',
];
const COLUMNAS4 = ['caso_id', 'etapa', 'tipo_prueba', 'esperado', 'obtenido', 'resultado', 'razon_fallo', 'modo', 'modelo', 'llamadas_herramientas', 'tokens_entrada', 'tokens_salida', 'costo_usd', 'latencia_s', 'fecha'];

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

export function PruebasCapa4({ paso = 0, final }) {
  useFuentes();
  const p = final ? 4 : paso;
  return (
    <div className="programa-cuerpo">
      <div className="pruebas-capa2 pruebas-capa4">
        <FilaPrueba activa={p >= 1} titulo="Elección y argumentos" sub="en los casos del grupo">
          <Celdas patron={[true, true, true, false, true, true, true, true, true, true]} encendidas={p >= 1} />
        </FilaPrueba>
        <FilaPrueba activa={p >= 2} titulo="Una falla por herramienta" sub="error, demora o datos inesperados">
          <Celdas patron={[true, true, true]} encendidas={p >= 2} rotulos={['buscar · error', 'comentar · demora', 'borrar · vacío']} />
        </FilaPrueba>
        <FilaPrueba activa={p >= 3} titulo="Bloqueo de escritura" sub="en modo de solo lectura">
          <Celdas patron={[true, true]} encendidas={p >= 3} rotulos={['comentar · bloqueada', 'borrar · bloqueada']} />
        </FilaPrueba>
        <div className={`fila-j7 ${ver(p >= 4)}`}>
          <b>Tabla de resultados</b>
          <div>
            {COLUMNAS4.map((c) => (
              <span key={c} className={c === 'llamadas_herramientas' ? 'clave' : ''}>{c}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_PRUEBAS4} paso={p} />
        <Ilustrativo texto="Resultados ilustrativos" />
      </div>
    </div>
  );
}
