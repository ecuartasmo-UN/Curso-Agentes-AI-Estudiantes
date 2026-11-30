/* Datos de los programas de la sesión 5. esbuild empaqueta estos JSON dentro de assets/js/programas.js.
   - herramientas_s5.json sale de ejemplos/herramientas_s5.py, sin clave: los esquemas que genera @tool,
     los tokens con tiktoken y o200k_base, el catálogo de 20 herramientas y las fallas con un modelo simulado.
   - llamadas_reales_s5.json sale del mismo script con --en-vivo: las llamadas reales de Claude Haiku 5.5
     y el conteo exacto de tokens de Anthropic.
   - mcp_s5.json sale de ejemplos/mcp_s5.py: las herramientas del servidor FastMCP, los mensajes JSON-RPC
     reales y las trazas del agente por MCP.
   Las cifras de las fuentes publicadas están en CIFRAS, con su fuente. */
import H from '../../ejemplos/datos/herramientas_s5.json';
import R from '../../ejemplos/datos/llamadas_reales_s5.json';
import M from '../../ejemplos/datos/mcp_s5.json';

export { H, R, M };

export const PRECIOS = H.precios_usd_millon;

/* Dinero con punto decimal y los decimales que pide cada cifra. */
export function usd(n, dec = 4) {
  return `USD ${Number(n).toFixed(dec)}`;
}

export const costo = (entrada, salida = 0) => (entrada * PRECIOS.entrada + salida * PRECIOS.salida) / 1e6;

/* La marca de una respuesta del modelo: real, con su modelo y su fecha, o simulada. */
export const marcaReal = (fecha = R.fecha) => `Real · Claude Haiku 5.5 · ${fecha}`;
export const marcaMcp = () => (M.modo === 'en_vivo' ? `Real · Claude Haiku 5.5 · ${M.fecha}` : 'Simulado');

/* Una llamada como texto corto: nombre(arg="valor", …). */
export function llamadaTexto(c) {
  const args = Object.entries(c.args || {}).map(([k, v]) => `${k}=${JSON.stringify(v)}`);
  return `${c.name}(${args.join(', ')})`;
}

/* ---------------------------------------------------------------- la traza real de una llamada */
export const TRAZA = R.traza; // human, ai (tool_use), tool, ai (end_turn)

/* ---------------------------------------------------------------- dos descripciones */
export const DOS = {
  pedido: R.dos_descripciones[0].pedido,
  vaga: R.dos_descripciones.filter((x) => x.etiqueta === 'vaga'),
  clara: R.dos_descripciones.filter((x) => x.etiqueta === 'clara'),
  defs: H.definiciones,
};

/* ---------------------------------------------------------------- conteos de tokens */
export const CONTEOS = R.conteos; // conteo exacto de Anthropic para Claude Haiku 5.5
export const CATALOGO = H.catalogo.map((c, i) => ({ ...c, tokens_anthropic: R.conteos.definiciones_catalogo[i].tokens }));
export const SISTEMA_HERRAMIENTAS = R.conteos.sistema_por_usar_herramientas.auto; // 286 con tool_choice auto

/* ---------------------------------------------------------------- MCP */
export const REGISTRO = M.registro;
export const HERRAMIENTAS_MCP = M.herramientas;

/* ---------------------------------------------------------------- cifras publicadas, con su fuente */
export const CIFRAS = {
  toolformer: {
    fuente: 'Schick et al. (2023), arXiv 2302.04761, tablas 3, 4 y 5',
    grupos: [
      { titulo: 'Completar hechos (LAMA)', medida: 'Aciertos en las primeras cinco palabras, %', tareas: ['SQuAD', 'Google-RE', 'T-REx'],
        valores: { 'GPT-J (6.7B)': [17.8, 4.9, 31.9], Toolformer: [33.8, 11.5, 53.5], 'GPT-3 (175B)': [26.8, 7.0, 39.8] } },
      { titulo: 'Problemas de matemáticas', medida: 'Primer número correcto, %', tareas: ['ASDiv', 'SVAMP', 'MAWPS'],
        valores: { 'GPT-J (6.7B)': [7.5, 5.2, 9.9], Toolformer: [40.4, 29.4, 44.0], 'GPT-3 (175B)': [14.0, 10.0, 19.8] } },
      { titulo: 'Preguntas abiertas', medida: 'Respuesta en las primeras 20 palabras, %', tareas: ['WebQS', 'NQ', 'TriviaQA'],
        valores: { 'GPT-J (6.7B)': [18.5, 12.8, 43.9], Toolformer: [26.3, 17.7, 48.8], 'GPT-3 (175B)': [29.0, 22.6, 65.9] } },
    ],
  },
  busqueda: {
    fuente: 'Anthropic (2025, 24 de noviembre), Introducing advanced tool use on the Claude Developer Platform',
    pares: [
      { modelo: 'Claude Opus 4', sin: 49, con: 74 },
      { modelo: 'Claude Opus 4.5', sin: 79.5, con: 88.1 },
    ],
    herramientas: 58,
    tokens_k: 55,
  },
};
