/* Los programas del bloque 5.1: cómo un modelo usa herramientas.
   - LlamadaHerramienta: el programa, el modelo y la herramienta, con los mensajes que viajan entre ellos.
   - DecoradorEsquema: de una función con @tool al esquema JSON que recibe el modelo, con sus tokens.
   - CostoHerramientas y DemoHerramientas: lo que cuestan 2, 5 y 20 herramientas en cada llamada.
   - DosDescripciones: el mismo pedido, con la descripción vaga y con la clara.
   - MasHerramientas y ResultadosToolformer: la evidencia publicada, con su fuente.
   - TresFallas: un error, una demora y un resultado enorme, con su traza.
   Las respuestas del modelo son reales: salen de ejemplos/herramientas_s5.py --en-vivo, con Claude Haiku 5.5. */
import { useFuentes, miles, Ilustrativo, Pie, ver } from './comun.jsx';
import { H, R, TRAZA, DOS, CONTEOS, CATALOGO, SISTEMA_HERRAMIENTAS, CIFRAS, usd, costo, marcaReal, llamadaTexto } from './datos.jsx';

const { useState } = React;

/* Marca de una respuesta real del modelo. */
export function MarcaReal({ texto }) {
  return <span className="marca-real">{texto || marcaReal()}</span>;
}

/* ================================================================ Una llamada a una herramienta */
const PIE_LLAMADA = [
  'Tres actores: el modelo, el programa y la herramienta. Cada clic es un mensaje.',
  'Paso 1. El programa envía los mensajes y la lista de herramientas: el nombre, la descripción y el esquema de cada una.',
  'Paso 2. El modelo no ejecuta nada: responde con una llamada, su nombre y sus argumentos. Termina con stop_reason «tool_use».',
  'Paso 3. El programa ejecuta la función, con esos argumentos.',
  'Paso 4. El resultado vuelve al modelo como un mensaje de herramienta, con el identificador de la llamada.',
  'Paso 5. El modelo escribe la respuesta final y termina con stop_reason «end_turn».',
];

const CARRILES = { modelo: 12, programa: 50, herramienta: 88 }; // posición de cada actor, en % del ancho

function Mensaje({ de, a, fila, alto, visto, titulo, children, clase = '' }) {
  const x1 = CARRILES[de];
  const x2 = CARRILES[a];
  const izq = Math.min(x1, x2);
  const ancho = Math.abs(x2 - x1);
  const haciaDerecha = x2 > x1;
  return (
    <div className={`ll-mensaje ${haciaDerecha ? 'derecha' : 'izquierda'} ${clase} ${ver(visto)}`}
      style={{ left: `${izq}%`, width: `${ancho}%`, top: `${fila}px`, height: `${alto}px` }}>
      <div className="ll-texto">
        <b>{titulo}</b>
        {children}
      </div>
      <div className="ll-flecha" aria-hidden="true" />
    </div>
  );
}

function BarraTokens({ etiqueta, partes, maximo, visto }) {
  const total = partes.reduce((s, p) => s + p.n, 0);
  return (
    <div className={`ll-barra ${ver(visto)}`}>
      <span className="ll-barra-rotulo">{etiqueta}</span>
      <span className="ll-pista" style={{ width: `${(total / maximo) * 100}%` }}>
        {partes.map((p) => (
          <span key={p.clase} className={`ll-parte ${p.clase}`} style={{ flexGrow: p.n }} title={`${p.nombre}: ${p.n} tokens`}>
            {p.n}
          </span>
        ))}
      </span>
      <b>{miles(total)}</b>
    </div>
  );
}

export function LlamadaHerramienta({ paso = 0, final }) {
  useFuentes();
  const p = final ? 5 : paso;
  const [, ai1, herr, ai2] = TRAZA.mensajes;
  const llamada = ai1.llamadas[0];
  const defs = CONTEOS.dos_claras - SISTEMA_HERRAMIENTAS; // las dos definiciones, en el conteo de Anthropic
  const msgs1 = ai1.tokens_entrada - CONTEOS.dos_claras;
  const msgs2 = ai2.tokens_entrada - CONTEOS.dos_claras;
  const partes = (m) => [
    { clase: 'p-defs', nombre: 'definiciones de las herramientas', n: defs },
    { clase: 'p-sist', nombre: 'sistema por usar herramientas', n: SISTEMA_HERRAMIENTAS },
    { clase: 'p-msgs', nombre: 'instrucciones y mensajes', n: m },
  ];
  const total = costo(ai1.tokens_entrada + ai2.tokens_entrada, ai1.tokens_salida + ai2.tokens_salida);
  const resultado = herr.texto.split('\n').map((l) => l.replace(/ \(fusionado, [0-9-]+\)/, '')).join(' · ');
  return (
    <div className="programa-cuerpo llamada-herramienta">
      <div className="ll-escena">
        {Object.entries({ modelo: 'Modelo', programa: 'Programa', herramienta: 'Herramienta' }).map(([id, nombre]) => (
          <div key={id} className={`ll-actor actor-${id}`} style={{ left: `${CARRILES[id]}%` }}>
            {nombre}
            <small>{id === 'modelo' ? 'Claude Haiku 5.5' : id === 'programa' ? 'tu código, con LangChain' : 'una función de Python'}</small>
          </div>
        ))}
        {Object.keys(CARRILES).map((id) => (
          <div key={id} className="ll-vida" style={{ left: `${CARRILES[id]}%` }} aria-hidden="true" />
        ))}
        <Mensaje de="programa" a="modelo" fila={60} alto={56} visto={p >= 1} titulo="1 · Los mensajes y las herramientas">
          <code>buscar_issues · buscar_pull_requests</code>
        </Mensaje>
        <Mensaje de="modelo" a="programa" fila={122} alto={86} visto={p >= 2} titulo="2 · Una llamada, no una acción">
          <code>{llamadaTexto(llamada)}</code>
          <span className="ll-chip">stop_reason: {ai1.stop_reason}</span>
        </Mensaje>
        <Mensaje de="programa" a="herramienta" fila={214} alto={50} visto={p >= 3} titulo="3 · El programa la ejecuta">
          <code>buscar_pull_requests(…)</code>
        </Mensaje>
        <Mensaje de="herramienta" a="programa" fila={270} alto={70} visto={p >= 4} titulo="4 · El resultado">
          <code className="ll-corto">{resultado}</code>
        </Mensaje>
        <Mensaje de="programa" a="modelo" fila={270} alto={70} visto={p >= 4} titulo="Mensaje de herramienta">
          <code>tool_call_id="{llamada.id.slice(0, 13)}…"</code>
        </Mensaje>
        <Mensaje de="modelo" a="programa" fila={346} alto={92} visto={p >= 5} titulo="5 · La respuesta final" clase="final">
          <span className="ll-respuesta">{ai2.texto.length > 132 ? `${ai2.texto.slice(0, 130)}…` : ai2.texto}</span>
          <span className="ll-chip exito">stop_reason: {ai2.stop_reason}</span>
        </Mensaje>
      </div>
      <div className="ll-contador">
        <BarraTokens etiqueta="Llamada 1 al modelo" partes={partes(msgs1)} maximo={ai2.tokens_entrada} visto={p >= 1} />
        <BarraTokens etiqueta="Llamada 2 al modelo" partes={partes(msgs2)} maximo={ai2.tokens_entrada} visto={p >= 4} />
        <div className="ll-leyenda">
          <span className="l-defs">definiciones de las herramientas</span>
          <span className="l-sist">sistema por usar herramientas</span>
          <span className="l-msgs">instrucciones y mensajes</span>
          <span className={`ll-costo ${ver(p >= 5)}`}>Dos llamadas: {usd(total, 6)}</span>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_LLAMADA} paso={p} />
        <MarcaReal />
      </div>
    </div>
  );
}

/* ================================================================ Del decorador al esquema */
const PIE_DECORADOR = [
  'Una función de Python con la marca @tool. No la escribes a mano: la lees y la configuras.',
  'Paso 1. @tool convierte la función en una herramienta. Su nombre es el de la función.',
  'Paso 2. El docstring, el texto entre comillas triples, se vuelve la descripción.',
  'Paso 3. Los type hints, los tipos de cada parámetro, se vuelven el esquema de los parámetros.',
  'Paso 4. Este es el esquema JSON real que recibe el modelo, generado por langchain 1.5.0.',
  'Paso 5. Esa definición viaja en cada llamada al modelo, y cada token se paga.',
];

/* Las seis líneas de la función, con su parte resaltable. */
const LINEAS_TOOL = [
  { parte: 'decorador', html: [<span key="a" className="c-clave">@tool</span>] },
  { parte: 'firma', html: [<span key="a" className="c-clave">def</span>, ' ', <span key="b" className="c-funcion">buscar_pull_requests</span>,
    '(consulta: ', <span key="c" className="c-tipo">str</span>, ', estado: ', <span key="d" className="c-tipo">Literal[</span>,
    <span key="e" className="c-texto">"abierto"</span>, ', ', <span key="f" className="c-texto">"fusionado"</span>, ', ',
    <span key="g" className="c-texto">"todos"</span>, <span key="h" className="c-tipo">]</span>, ' = ', <span key="i" className="c-texto">"todos"</span>,
    ') -> ', <span key="j" className="c-tipo">str</span>, ':'] },
  { parte: 'doc', html: ['    ', <span key="a" className="c-texto">"""Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.</span>] },
  { parte: 'doc', html: ['    ', <span key="a" className="c-texto">Úsala para saber si un error ya se corrigió o qué cambió en el código.</span>] },
  { parte: 'doc', html: ['    ', <span key="a" className="c-texto">Un arreglo existe cuando su pull request está fusionado."""</span>] },
  { parte: 'cuerpo', html: ['    ', <span key="a" className="c-clave">return</span>, ' buscar(PULL_REQUESTS, consulta, estado)'] },
];

/* El esquema real, en seis líneas, armado a partir del JSON que generó LangChain. */
function lineasEsquema(def) {
  const props = def.input_schema.properties;
  const estado = props.estado;
  const desc = def.description.split('\n')[0];
  return [
    `{"name": "${def.name}",`,
    ` "description": "${desc.slice(0, 44)}…",`,
    ` "input_schema": {"type": "${def.input_schema.type}", "required": ${JSON.stringify(def.input_schema.required).replace(/,/g, ', ')},`,
    `   "properties": {"consulta": ${JSON.stringify(props.consulta).replace(/:/g, ': ')},`,
    `     "estado": {"type": "${estado.type}", "default": "${estado.default}",`,
    `                "enum": ${JSON.stringify(estado.enum).replace(/,/g, ', ')}}}}}`,
  ];
}

export function DecoradorEsquema({ paso = 0, final }) {
  useFuentes();
  const p = final ? 5 : paso;
  const D = H.decorador;
  const activa = p === 1 ? 'decorador' : p === 2 ? 'doc' : p === 3 ? 'firma' : null;
  const tokensAnthropic = CONTEOS.definiciones_catalogo.find((d) => d.nombre === D.nombre).tokens;
  return (
    <div className="programa-cuerpo decorador-esquema">
      <pre className={`lp-codigo de-codigo ${activa ? 'leyendo' : ''}`}>
        {LINEAS_TOOL.map((l, i) => (
          <div key={i} className={`lp-linea ${activa && l.parte === activa ? 'activa' : ''}`}>
            <span className="lp-numero">{i + 1}</span>
            <span>{l.html}</span>
          </div>
        ))}
      </pre>
      <div className="de-paneles">
        <div className="de-izquierda">
          <div className={`tarjeta de-panel ${ver(p >= 1)}`}>
            <h4>Nombre</h4>
            <code>{D.nombre}</code>
          </div>
          <div className={`tarjeta de-panel ${ver(p >= 2)}`}>
            <h4>Descripción, desde el docstring</h4>
            <p>{D.descripcion}</p>
          </div>
          <div className={`tarjeta de-panel ${ver(p >= 3)}`}>
            <h4>Parámetros, desde los type hints</h4>
            <table className="de-parametros">
              <tbody>
                <tr><td><code>consulta</code></td><td>texto</td><td>obligatorio</td></tr>
                <tr><td><code>estado</code></td><td>uno de tres valores</td><td>por defecto, «todos»</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="de-derecha">
          <div className={`de-json ${ver(p >= 4)}`}>
            <h4>Lo que recibe el modelo</h4>
            <pre>{lineasEsquema(D.definicion).join('\n')}</pre>
          </div>
          <div className={`de-tokens ${ver(p >= 5)}`}>
            <div className="cifra-grande"><b>{D.tokens_o200k}</b><span>tokens con o200k_base, de tiktoken</span></div>
            <div className="cifra-grande"><b>{tokensAnthropic}</b><span>tokens con el conteo de Anthropic, para Claude Haiku 5.5</span></div>
          </div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_DECORADOR} paso={p} />
      </div>
    </div>
  );
}

/* ================================================================ Lo que cuesta cada herramienta */
const PIE_COSTO = [
  'Lo que suman las definiciones en cada llamada al modelo. Cada clic agrega una barra.',
  'Dos herramientas: las del ejemplo de la sesión.',
  'Cinco herramientas: el costo fijo de usar herramientas pesa menos; las definiciones, más.',
  'Veinte herramientas: casi 2 800 tokens antes de que el modelo lea el pedido.',
];

export function CostoHerramientas({ paso = 0, final }) {
  useFuentes();
  const p = final ? 3 : paso;
  const filas = [2, 5, 20].map((n) => {
    const total = CONTEOS.por_numero[String(n)];
    return { n, total, sistema: SISTEMA_HERRAMIENTAS, defs: total - SISTEMA_HERRAMIENTAS, mil: costo(total) * 1000 };
  });
  const maximo = filas[filas.length - 1].total;
  return (
    <div className="programa-cuerpo costo-herramientas">
      <div className="ch-filas">
        {filas.map((f, i) => (
          <div key={f.n} className={`ch-fila ${ver(p >= i + 1)}`}>
            <span className="ch-rotulo"><b>{f.n}</b> herramientas</span>
            <span className="ch-pista">
              <span className="ch-sistema" style={{ width: `${(f.sistema / maximo) * 100}%` }}>{f.sistema}</span>
              <span className="ch-defs" style={{ width: `${(f.defs / maximo) * 100}%` }}>{miles(f.defs)}</span>
            </span>
            <span className="ch-total"><b>{miles(f.total)}</b> tokens</span>
            <span className="ch-mil">{usd(f.mil, 2)} por cada mil llamadas</span>
          </div>
        ))}
      </div>
      <div className="tp-leyenda">
        <span className="l-sist">sistema por usar herramientas, el mismo con 2 o con 20</span>
        <span className="l-defs">definiciones de las herramientas</span>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_COSTO} paso={p} />
        <MarcaReal texto={`Conteo real · Anthropic · ${CONTEOS.fecha}`} />
      </div>
    </div>
  );
}

/* ================================================================ Demostración: agrega herramientas */
export function DemoHerramientas() {
  useFuentes();
  const [activas, setActivas] = useState(() => new Set([0, 1]));
  const tok = window.GPTTokenizer_o200k_base;
  const hay = !!(tok && tok.encode);
  const lista = [...activas].sort((a, b) => a - b).map((i) => CATALOGO[i]);
  const o200k = hay ? lista.reduce((s, c) => s + tok.encode(c.texto).length, 0) : lista.reduce((s, c) => s + c.tokens_o200k, 0);
  const anthropic = lista.length ? SISTEMA_HERRAMIENTAS + lista.reduce((s, c) => s + c.tokens_anthropic, 0) : 0;
  const soltar = (e) => e && e.currentTarget && e.currentTarget.blur();
  const alternar = (i, e) => {
    setActivas((prev) => {
      const s = new Set(prev);
      if (s.has(i)) s.delete(i);
      else s.add(i);
      return s;
    });
    soltar(e);
  };
  const todas = (si, e) => {
    setActivas(new Set(si ? CATALOGO.map((_, i) => i) : []));
    soltar(e);
  };
  return (
    <div className="programa-cuerpo demo-herramientas">
      <div className="dh-catalogo">
        {CATALOGO.map((c, i) => (
          <button key={c.nombre} type="button" className={`dh-chip ${activas.has(i) ? 'activa' : ''} ${c.escritura ? 'escritura' : ''}`}
            onClick={(e) => alternar(i, e)} aria-pressed={activas.has(i)}>
            {c.nombre}
          </button>
        ))}
      </div>
      <div className="dh-controles">
        <button type="button" onClick={(e) => todas(true, e)}>Todas</button>
        <button type="button" onClick={(e) => todas(false, e)}>Ninguna</button>
        <span className="chico texto-suave">Haz clic en una herramienta para agregarla o quitarla.</span>
      </div>
      <div className="dl-cifras dh-cifras">
        <div><b>{activas.size}</b><span>herramientas en la llamada</span></div>
        <div><b>{miles(o200k)}</b><span>tokens con o200k_base, contados aquí con gpt-tokenizer</span></div>
        <div><b>{miles(anthropic)}</b><span>tokens para Claude Haiku 5.5, con los 286 del sistema</span></div>
        <div><b>{usd(costo(anthropic) * 1000, 3)}</b><span>por cada mil llamadas, solo por las definiciones</span></div>
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">Los tokens de Claude suman las definiciones medidas una a una con el conteo de Anthropic. El borde punteado marca las herramientas de escritura.</p>
        <Ilustrativo texto="Catálogo ilustrativo" />
      </div>
    </div>
  );
}

/* ================================================================ Dos descripciones, dos decisiones */
const PIE_DOS = [
  'El mismo pedido, dos veces. Solo cambia cómo están escritas las herramientas.',
  'Paso 1. El pedido no dice «pull request»: dice «cambios ya fusionados».',
  'Paso 2. Dos herramientas parecidas, con la misma descripción vaga y un parámetro «q».',
  'Paso 3. El modelo eligió bien la herramienta, pero pidió estado="merged": un valor que el repositorio no conoce.',
  'Paso 4. Las mismas herramientas, con descripciones que dicen cuándo usar cada una y qué valores acepta «estado».',
  'Paso 5. Una sola llamada, con estado="fusionado". Pasó en los cinco intentos.',
];

function TarjetaHerramienta({ def, variante }) {
  const props = def.definicion.input_schema.properties;
  return (
    <div className={`dd-herramienta ${variante}`}>
      <code className="dd-nombre">{def.nombre}</code>
      <p className="dd-desc">{def.descripcion.replace(/\n/g, ' ')}</p>
      <div className="dd-params">
        {Object.entries(props).map(([k, v]) => (
          <span key={k}><code>{k}</code>: {v.enum ? v.enum.map((x) => `"${x}"`).join(' | ') : v.type === 'string' ? 'texto' : v.type}</span>
        ))}
      </div>
    </div>
  );
}

function Llamadas({ intento, malo }) {
  return (
    <ul className="dd-llamadas">
      {intento.llamadas.map((c, i) => (
        <li key={i}>
          <code>
            {c.name}(
            {Object.entries(c.args).map(([k, v], j) => (
              <span key={k}>
                {j ? ', ' : ''}
                {k}=<span className={malo && k === 'estado' ? 'dd-malo' : k === 'estado' ? 'dd-bueno' : ''}>{JSON.stringify(v)}</span>
              </span>
            ))}
            )
          </code>
        </li>
      ))}
    </ul>
  );
}

export function DosDescripciones({ paso = 0, final }) {
  useFuentes();
  const p = final ? 5 : paso;
  const vaga = DOS.vaga[0];
  const clara = DOS.clara[0];
  const llamadasVaga = DOS.vaga.map((x) => x.llamadas.length);
  const todasMerged = DOS.vaga.every((x) => x.llamadas.every((c) => c.args.estado === 'merged'));
  const todasBien = DOS.clara.every((x) => x.llamadas.length === 1 && x.llamadas[0].name === 'buscar_pull_requests' && x.llamadas[0].args.estado === 'fusionado');
  return (
    <div className="programa-cuerpo dos-descripciones">
      <p className={`dd-pedido ${ver(p >= 1)}`}><b>Pedido</b>«{DOS.pedido}»</p>
      <div className="dd-columnas">
        <div className="dd-columna">
          <h4 className={ver(p >= 2)}>Descripción vaga</h4>
          <div className={ver(p >= 2)}>
            {DOS.defs.vaga.map((d) => <TarjetaHerramienta key={d.nombre} def={d} variante="vaga" />)}
          </div>
          <div className={`dd-resultado malo ${ver(p >= 3)}`}>
            <Llamadas intento={vaga} malo />
            <span>
              {todasMerged ? `estado="merged" en los ${DOS.vaga.length} intentos` : 'estado distinto de los permitidos'}, con {Math.min(...llamadasVaga)} o {Math.max(...llamadasVaga)} llamadas cada vez.
            </span>
          </div>
        </div>
        <div className="dd-columna">
          <h4 className={ver(p >= 4)}>Descripción clara</h4>
          <div className={ver(p >= 4)}>
            {DOS.defs.clara.map((d) => <TarjetaHerramienta key={d.nombre} def={d} variante="clara" />)}
          </div>
          <div className={`dd-resultado bueno ${ver(p >= 5)}`}>
            <Llamadas intento={clara} />
            <span>{todasBien ? `La misma llamada en los ${DOS.clara.length} intentos.` : 'Revisa los intentos en ejemplos/.'}</span>
          </div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_DOS} paso={p} />
        <MarcaReal texto={`Real · Claude Haiku 5.5 · 5 intentos por variante · ${R.fecha}`} />
      </div>
    </div>
  );
}

/* ================================================================ Más herramientas no siempre ayudan */
export function MasHerramientas() {
  useFuentes();
  const B = CIFRAS.busqueda;
  return (
    <div className="programa-cuerpo mas-herramientas">
      <div className="mh-grafico">
        {B.pares.map((par) => (
          <div key={par.modelo} className="mh-par">
            <h4>{par.modelo}</h4>
            <div className="mh-barra sin"><span style={{ width: `${par.sin}%` }} /><b>{par.sin} %</b><small>todas las definiciones cargadas</small></div>
            <div className="mh-barra con"><span style={{ width: `${par.con}%` }} /><b>{par.con} %</b><small>con búsqueda de herramientas</small></div>
          </div>
        ))}
      </div>
      <div className="cifra-grande mh-cifra">
        <b>≈ {B.tokens_k} 000</b>
        <span>tokens ocupan {B.herramientas} herramientas de cinco servidores MCP, antes de empezar la conversación</span>
      </div>
    </div>
  );
}

/* ================================================================ Lo que midió Toolformer */
const COLORES_MODELO = { 'GPT-J (6.7B)': 'var(--texto-tenue)', Toolformer: 'var(--acento)', 'GPT-3 (175B)': 'var(--acento-2)' };

export function ResultadosToolformer() {
  useFuentes();
  const T = CIFRAS.toolformer;
  const maximo = 70;
  return (
    <div className="programa-cuerpo resultados-toolformer">
      <div className="rt-leyenda leyenda-puntos">
        {Object.entries(COLORES_MODELO).map(([m, c]) => (
          <span key={m}><i style={{ background: c }} />{m}</span>
        ))}
      </div>
      <div className="rt-paneles">
        {T.grupos.map((g) => (
          <div key={g.titulo} className="rt-panel">
            <h4>{g.titulo}</h4>
            <p className="rt-medida">{g.medida}</p>
            {g.tareas.map((tarea, i) => (
              <div key={tarea} className="rt-tarea">
                <span className="rt-nombre">{tarea}</span>
                {Object.entries(g.valores).map(([modelo, vals]) => (
                  <span key={modelo} className="rt-barra">
                    <span style={{ width: `${(vals[i] / maximo) * 100}%`, background: COLORES_MODELO[modelo] }} />
                    <b>{vals[i].toFixed(1)}</b>
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================ Tres fallas */
const PIE_FALLAS = [
  'Tres formas de fallar. Cada clic llena una columna con su traza real.',
  'Un error: con ToolErrorMiddleware, la excepción vuelve al modelo como un mensaje con estado «error». El modelo lo informa.',
  'Una demora: el tiempo de espera agotado se trata como un error. El modelo reintentó una vez y luego lo informó.',
  'Un resultado enorme: la herramienta devuelve 5 de 1 240 issues y dice cómo filtrar. El modelo no inventa los demás.',
];

const RESUMEN_FALLA = {
  error: { clase: 'aviso', texto: 'Informa el error' },
  demora: { clase: 'aviso', texto: 'Reintenta una vez e informa' },
  enorme: { clase: 'exito', texto: 'Muestra lo recortado y pide un filtro' },
};

function MiniTraza({ mensajes }) {
  return (
    <ol className="tz-lista mini">
      {mensajes.filter((m) => m.tipo !== 'human').map((m, i) => (
        <li key={i} className={`tz-mensaje ${m.tipo === 'ai' ? 'rol-modelo' : 'rol-herramienta'} ${m.status === 'error' ? 'rol-limite' : ''}`}>
          <span className="tz-rol">
            {m.tipo === 'ai' ? 'Modelo' : 'Herramienta'}
            {m.tipo === 'tool' ? <em className={m.status === 'error' ? 'tz-error' : ''}>{m.status}</em> : null}
          </span>
          {m.tipo === 'ai' && m.llamadas.length ? (
            <span className="tz-llamada">pide <code>{llamadaTexto(m.llamadas[0])}</code></span>
          ) : (
            <span className="tz-texto">{m.texto.length > 118 ? `${m.texto.slice(0, 116)}…` : m.texto}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export function TresFallas({ paso = 0, final }) {
  useFuentes();
  const p = final ? 3 : paso;
  return (
    <div className="programa-cuerpo tres-fallas">
      <div className="tres-trazas">
        {R.fallas.map((f, i) => (
          <div key={f.id} className={`tt-columna ${ver(p >= i + 1)}`}>
            <h3>{f.titulo}</h3>
            <p className="tf-pedido">«{f.pedido}»</p>
            <MiniTraza mensajes={f.mensajes} />
            <div className={`tt-resultado ${RESUMEN_FALLA[f.id].clase}`}>
              <b>{RESUMEN_FALLA[f.id].texto}</b>
              <span>No inventa un resultado.</span>
            </div>
          </div>
        ))}
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_FALLAS} paso={p} />
        <MarcaReal />
      </div>
    </div>
  );
}
