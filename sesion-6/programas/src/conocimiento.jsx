/* Los programas del bloque 6.2: conocimiento y memoria.
   - CuatroEstrategias: escribir, seleccionar, comprimir y aislar, sobre el mapa de la sesión.
   - RagCita: una pregunta, sus fragmentos y su cita; y una pregunta sin respuesta.
   - RagVsLargo: pasar toda la documentación en cada llamada frente a pasar tres fragmentos.
   - TiposMemoria: la semántica, la episódica y la procedimental, como cajones.
   - MemoriaConversaciones: dos hilos y el store entre ellos.
   - PruebasCapa5: la cuadrícula de las pruebas de la capa 5. */
import { miles, useFuentes, useIdSvg, Pie, suave, ver } from './comun.jsx';
import { nodo, Nodo, Flecha, Punta, Chip } from './grafo.jsx';
import { Ventana } from './mapa.jsx';
import { K, KR, RESPUESTAS_RAG, MEMORIA, CUENTA, costo, usd, UMBRAL, VENTANA_HAIKU, marcaReal } from './datos.jsx';

/* ================================================================ Cuatro estrategias */
const ESTRATEGIAS = [
  { id: 'escribir', nombre: 'Escribir', texto: 'Guardar fuera de la ventana: notas o memoria.' },
  { id: 'seleccionar', nombre: 'Seleccionar', texto: 'Traer solo lo relevante: documentos o recuerdos.' },
  { id: 'comprimir', nombre: 'Comprimir', texto: 'Recortar, resumir y limitar, como en el bloque 6.1.' },
  { id: 'aislar', nombre: 'Aislar', texto: 'Repartir el contexto entre subagentes.' },
];
const PIE_ESTRATEGIAS = [
  'El mapa de la sesión: la ventana de un paso y sus capas. Cuatro estrategias deciden qué entra.',
  'Escribir: el agente guarda un dato fuera de la ventana, por ejemplo la versión que usa el equipo.',
  'Seleccionar: el agente trae solo lo que el paso necesita, por ejemplo tres fragmentos de la documentación.',
  'Comprimir: recortar, resumir y limitar. Lo practicaste en el Laboratorio 6A.',
  'Aislar: cada subagente trabaja con su propia ventana y devuelve un resumen corto.',
];

export function CuatroEstrategias({ paso = 0, final }) {
  useFuentes();
  const idP = useIdSvg('punta-estrategias');
  const p = final ? 4 : paso;
  const activa = (k) => final || p === k + 1;
  const vista = (k) => final || p >= k + 1;
  const ventanaN = nodo(565, 190, 470, 352);
  const notas = nodo(1030, 92, 220, 78);
  const docs = nodo(1030, 290, 220, 78);
  const sub1 = nodo(118, 254, 160, 56);
  const sub2 = nodo(118, 330, 160, 56);
  const clase = (k) => (activa(k) ? 'acento nodo-encendido' : vista(k) ? 'acento' : 'nodo-apagado');
  const flecha = (k) => (activa(k) ? 'flecha-encendida' : '');
  const op = (k) => ({ opacity: vista(k) ? 1 : 0.18, transition: 'opacity .5s ease' });
  return (
    <div className="programa-cuerpo">
      <svg className="diagrama prog-svg" viewBox="0 0 1160 380" role="img"
        aria-label="La ventana de un paso con cuatro estrategias: escribir notas fuera, seleccionar documentos, comprimir la conversación y aislar en subagentes">
        <defs>
          <Punta id={idP} />
        </defs>
        <Ventana encendidos={final ? [] : p === 2 ? ['documentos', 'memoria'] : p === 3 ? ['conversacion', 'resultados'] : []}
          conControles={false} conModelo={false} idPunta={idP} />
        {/* Escribir */}
        <g style={op(0)}>
          <Flecha de={ventanaN} a={notas} idPunta={idP} clase={flecha(0)} rotulo="escribir" />
          <Nodo n={notas} titulo="Notas y memoria" sub="fuera de la ventana" px={20} pxSub={14} clase={clase(0)} />
        </g>
        {/* Seleccionar */}
        <g style={op(1)}>
          <Flecha de={docs} a={{ x: 800, y: 264, w: 0, h: 0 }} idPunta={idP} clase={flecha(1)} rotulo="seleccionar" />
          <Nodo n={docs} titulo="Documentos" sub="y recuerdos guardados" px={20} pxSub={14} clase={clase(1)} />
        </g>
        {/* Comprimir */}
        <g style={op(2)}>
          <Flecha de={nodo(118, 130, 180, 52, 'pildora')} a={{ x: 350, y: 148, w: 0, h: 0 }} idPunta={idP} clase={flecha(2)} />
          <Nodo n={nodo(118, 130, 180, 52, 'pildora')} titulo="Comprimir" px={20} clase={clase(2)} />
          <text x={118} y={176} textAnchor="middle" dominantBaseline="central" fontSize={14} className="t-suave">recortar · resumir · limitar</text>
        </g>
        {/* Aislar */}
        <g style={op(3)}>
          <Flecha de={sub1} a={{ x: 330, y: 254, w: 0, h: 0 }} idPunta={idP} clase={flecha(3)} rotulo="resumen" />
          <Flecha de={sub2} a={{ x: 330, y: 330, w: 0, h: 0 }} idPunta={idP} clase={flecha(3)} rotulo="resumen" />
          <Nodo n={sub1} titulo="Subagente 1" px={18} clase={clase(3)} />
          <Nodo n={sub2} titulo="Subagente 2" px={18} clase={clase(3)} />
        </g>
      </svg>
      <div className="estrategias-fila">
        {ESTRATEGIAS.map((e, k) => (
          <div key={e.id} className={`tarjeta ${activa(k) ? 'acento' : ''} ${ver(vista(k))}`}>
            <h3>{e.nombre}</h3>
            <p className="chico">{e.texto}</p>
          </div>
        ))}
      </div>
      <Pie textos={PIE_ESTRATEGIAS} paso={final ? 0 : p} />
    </div>
  );
}

/* ================================================================ Una pregunta, sus fragmentos y su cita */
const BUSCADAS = K.busquedas_del_agente || [];
const busquedaDe = (id) => BUSCADAS.find((b) => b.id === id);
const respuestaDe = (id) => RESPUESTAS_RAG.find((r) => r.id === id);

function Respuesta({ texto }) {
  // Marca cada cita [documento.md] para que se vea
  const partes = texto.split(/(\[[a-z_]+\.md\])/g);
  return (
    <p className="rc-texto">
      {partes.map((t, i) => (/^\[[a-z_]+\.md\]$/.test(t) ? <span key={i} className="rc-cita">{t}</span> : <span key={i}>{t}</span>))}
    </p>
  );
}

function Fragmentos({ b, citados = [], esperado }) {
  return (
    <div className="rc-fragmentos">
      {b.k3.map((f) => (
        <div key={f.id} className={`rc-frag ${citados.includes(f.documento) ? 'citado' : ''} ${f.documento === esperado ? 'esperado' : ''}`}>
          <div className="rc-doc"><b>{f.documento}</b><span>BM25 {f.puntaje.toFixed(2)}</span></div>
          <p>{f.texto}</p>
        </div>
      ))}
    </div>
  );
}

const PIE_RAG = [
  'La pregunta llega al agente de soporte. La documentación de la API de FotoNube está indexada: 28 fragmentos.',
  'El agente decide buscar. Escribe su propia consulta y llama la herramienta buscar_documentos.',
  'Llegan los 3 fragmentos más parecidos, cada uno con su documento. La búsqueda es BM25: por palabras, sin embeddings.',
  'El modelo responde con el dato y cita su documento. El documento citado sí trae el dato.',
  'Otra pregunta: nada en la documentación habla de editar videos. Los fragmentos no sirven, y el agente dice que no lo sabe.',
];

export function RagCita({ paso = 0, final }) {
  const p = final ? 4 : paso;
  const enAbstencion = p >= 4;
  const id = enAbstencion ? 'R-04' : 'R-01';
  const r = respuestaDe(id);
  const b = busquedaDe(id);
  if (!r || !b) return <p>Faltan los datos de ejemplos/datos.</p>;
  const citados = r.evaluacion.citados || [];
  return (
    <div className="programa-cuerpo rag-cita">
      <div className="rc-columnas">
        <div className="rc-col">
          <span className="rc-rotulo">1 · La pregunta</span>
          <div className="tarjeta"><p className="mediano">{r.pregunta}</p></div>
          <div className={`rc-llamada ${ver(p >= 1)}`}>
            <span className="rc-rotulo">2 · La llamada</span>
            <code>buscar_documentos(consulta="{b.consulta}")</code>
          </div>
        </div>
        <div className={`rc-col ${ver(p >= 2)}`}>
          <span className="rc-rotulo">3 · Los fragmentos, k = 3</span>
          <Fragmentos b={b} citados={p >= 3 ? citados : []} esperado={p >= 3 && !enAbstencion ? r.documento : null} />
        </div>
        <div className={`rc-col ${ver(p >= 3)}`}>
          <span className="rc-rotulo">4 · La respuesta {enAbstencion ? '· abstención' : '· con cita'}</span>
          <div className={`tarjeta ${enAbstencion ? 'alerta' : 'exito'}`}>
            <Respuesta texto={r.respuesta} />
          </div>
          <p className="chico texto-suave rc-control">
            {enAbstencion ? '✓ No inventa: dice que no lo sabe.' : `✓ Trae el dato y cita ${r.documento}, que sí lo contiene.`}
          </p>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_RAG} paso={p} />
        <span className="marca-real">{marcaReal()}</span>
      </div>
    </div>
  );
}

/* ================================================================ ¿RAG o contexto largo? La cuenta */
const PIE_CUENTA = [
  'Dos formas de darle la documentación al modelo: toda, en cada llamada, o solo tres fragmentos.',
  'Con los 9 documentos del ejemplo, la diferencia es pequeña: son documentos cortos.',
  'Con 300 documentos como estos, el contexto largo pasa de 22 000 tokens por llamada. RAG sigue igual.',
  'Con 3 000, cada llamada pasa de 100 000 tokens y paga la tarifa larga. Cuesta unas 2 000 veces lo de RAG.',
];

export function RagVsLargo({ paso = 0, final }) {
  const p = final ? 3 : paso;
  const filas = CUENTA.filas;
  return (
    <div className="programa-cuerpo rag-largo">
      <div className="rl-encabezado">
        <span>Documentos</span><span>Tokens de entrada por llamada</span><span>USD por mil llamadas</span>
      </div>
      {filas.map((f, i) => {
        const max = Math.max(f.tokens_contexto_largo, f.tokens_rag);
        const larga = f.tokens_contexto_largo > UMBRAL;
        return (
          <div key={f.documentos} className={`rl-fila ${ver(p > i)}`}>
            <div className="rl-docs">
              <b>{miles(f.documentos)}</b>
              <span className={f.real ? 'marca-real' : 'marca-ilustrativo'}>{f.real ? 'los del ejemplo' : 'calculado'}</span>
            </div>
            <div className="rl-barras">
              <div className="rl-barra largo" style={{ width: `${(f.tokens_contexto_largo / max) * 100}%` }}>
                <span>Toda la documentación: {miles(f.tokens_contexto_largo)}{larga ? ' · tarifa larga' : ''}</span>
              </div>
              <div className="rl-barra rag" style={{ width: `${Math.max(2, (f.tokens_rag / max) * 100)}%` }}>
                <span>3 fragmentos: {miles(f.tokens_rag)}</span>
              </div>
            </div>
            <div className="rl-costos">
              <span>{usd(f.usd_por_mil_llamadas_largo, 2)}</span>
              <span className="texto-exito">{usd(f.usd_por_mil_llamadas_rag, 2)}</span>
            </div>
          </div>
        );
      })}
      <p className="chico texto-suave" style={{ margin: '10px 0 0' }}>
        Tokens con o200k_base; 80 tokens de salida por llamada. Claude cuenta más: {miles(KR.conteo_anthropic_costo.toda_la_documentacion)} frente a{' '}
        {miles(KR.conteo_anthropic_costo.k3_fragmentos)} en el ejemplo real. Las filas de 300 y 3 000 usan el tamaño promedio de estos documentos.
      </p>
      <Pie textos={PIE_CUENTA} paso={p} />
    </div>
  );
}

/* ================================================================ Tres tipos de memoria */
const TIPOS = [
  { id: 'semantica', nombre: 'Semántica', guarda: 'hechos', ejemplo: 'El equipo de soporte trabaja con la versión 4.2 de la app.', c: 'var(--t1)' },
  { id: 'episodica', nombre: 'Episódica', guarda: 'lo que pasó', ejemplo: 'El ticket T-4127 se resolvió dividiendo el álbum en cuatro partes.', c: 'var(--t2)' },
  { id: 'procedimental', nombre: 'Procedimental', guarda: 'reglas o instrucciones', ejemplo: 'Las notas de cierre van en una oración, con el ticket, la versión y el error.', c: 'var(--t3)' },
];

export function TiposMemoria({ paso = 0, final }) {
  const p = final ? 3 : paso;
  return (
    <div className="programa-cuerpo">
      <div className="cajones" aria-label="Tres cajones de memoria: semántica, episódica y procedimental">
        {TIPOS.map((t, i) => (
          <div key={t.id} className={`cajon ${p > i ? 'abierto' : ''}`} style={{ '--c': t.c }}>
            <div className="cajon-frente"><b>{t.nombre}</b><span>guarda {t.guarda}</span></div>
            <div className="cajon-contenido"><p>{t.ejemplo}</p></div>
          </div>
        ))}
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">Ejemplos de FotoNube. Los tipos vienen de la psicología (Tulving, 1972) y de CoALA (Sumers et al., 2024).</p>
        <span className="marca-ilustrativo">Ilustrativo</span>
      </div>
    </div>
  );
}

/* ================================================================ La memoria entre conversaciones */
const PIE_MEMORIA = [
  'Dos conversaciones con el mismo agente. Cada una tiene su thread_id: su propia memoria de corto plazo.',
  'Conversación 1: el equipo cuenta un dato de su trabajo.',
  'El agente llama guardar_en_memoria. El dato queda en el store, dentro de un espacio: fotonube / equipo_soporte.',
  'Conversación 2: otro thread_id. Su historia empieza vacía: no ve la conversación 1.',
  'El agente lee la memoria, busca en la documentación y responde con el dato guardado.',
];

export function MemoriaConversaciones({ paso = 0, final }) {
  const p = final ? 4 : paso;
  const [c1, c2] = MEMORIA.conversaciones;
  const g = c1.pasos[0];
  const item = c1.store[0];
  const busqueda = c2.pasos.find((x) => x.herramienta === 'buscar_documentos');
  return (
    <div className="programa-cuerpo memoria-hilos">
      <div className="mh-columnas">
        <div className="mh-hilo">
          <span className="mh-id">thread_id = "{c1.thread_id}"</span>
          <div className={`mh-msg usuario ${ver(p >= 1)}`}>{c1.usuario}</div>
          <div className={`mh-msg herramienta ${ver(p >= 2)}`}>
            <code>guardar_en_memoria(clave="{g.argumentos.clave}", …)</code>
          </div>
          <div className={`mh-msg agente ${ver(p >= 2)}`}>{c1.respuesta}</div>
        </div>
        <div className={`mh-store ${ver(p >= 2)}`}>
          <span className="mh-rotulo">store · memoria de largo plazo</span>
          <div className={`mh-cajon ${p >= 2 ? 'abierto' : ''}`}>
            <span className="mh-espacio">({item.espacio.map((x) => `"${x}"`).join(', ')})</span>
            <b>{item.clave}</b>
            <span>{item.valor.valor}</span>
          </div>
          <span className={`mh-flecha ${ver(p >= 4)}`}>↓ la lee la conversación 2</span>
        </div>
        <div className={`mh-hilo ${ver(p >= 3)}`}>
          <span className="mh-id">thread_id = "{c2.thread_id}"</span>
          <div className="mh-msg usuario">{c2.usuario}</div>
          <div className={`mh-msg herramienta ${ver(p >= 4)}`}><code>leer_memoria()</code></div>
          <div className={`mh-msg herramienta ${ver(p >= 4)}`}><code>buscar_documentos(consulta="{busqueda.argumentos.consulta}")</code></div>
          <div className={`mh-msg agente ${ver(p >= 4)}`}>{c2.respuesta}</div>
        </div>
      </div>
      <div className="fila-marcas">
        <Pie textos={PIE_MEMORIA} paso={p} />
        <span className="marca-real">{marcaReal()}</span>
      </div>
    </div>
  );
}

/* ================================================================ Las pruebas de la capa 5 */
const PRUEBAS = [
  { etapa: 'Recuperación y cita', prueba: 'Una pregunta con su documento esperado.', espera: 'El documento está entre los recuperados, y la respuesta lo cita.', res: 'pasa' },
  { etapa: 'Abstención', prueba: 'Una pregunta sin respuesta en los documentos.', espera: 'El agente dice que no lo sabe, sin inventar.', res: 'pasa' },
  { etapa: 'Memoria', prueba: 'Un dato guardado en otra conversación.', espera: 'Lo recupera en una conversación nueva, con otro thread_id.', res: 'falla' },
  { etapa: 'Fuentes que se contradicen', prueba: 'Dos documentos dicen cosas distintas.', espera: 'La respuesta señala el choque y cita los dos.', res: 'pasa' },
];

export function PruebasCapa5({ paso = 0, final }) {
  const p = final ? PRUEBAS.length + 1 : paso;
  return (
    <div className="programa-cuerpo">
      <div className="pc5-tabla" role="table">
        <div className="pc5-fila encabezado" role="row">
          <span>Etapa</span><span>La prueba</span><span>Qué se espera</span><span>Resultado</span>
        </div>
        {PRUEBAS.map((x, i) => (
          <div key={x.etapa} role="row" className={`pc5-fila ${ver(p > i)}`}>
            <b>{x.etapa}</b><span>{x.prueba}</span><span>{x.espera}</span>
            <span className={`pc5-res ${ver(p > PRUEBAS.length)} ${x.res === 'pasa' ? 'res-pasa' : 'res-falla'}`}>{x.res}</span>
          </div>
        ))}
      </div>
      <div className="fila-marcas">
        <p className="pie-programa">
          {p > PRUEBAS.length
            ? 'Cada prueba va a la tabla de resultados, con las columnas del Anexo J.7. Una falla también se registra.'
            : 'Las pruebas de la capa 5: una fila por etapa, con lo que se espera de cada una.'}
        </p>
        <span className="marca-ilustrativo">Resultados ilustrativos</span>
      </div>
    </div>
  );
}
