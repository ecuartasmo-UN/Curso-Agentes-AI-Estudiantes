/* Los datos de los programas de la sesión 6. Entran al archivo compilado desde ejemplos/datos/*.json.
   - contexto_s6.json: los tokens de cada paso de la conversación de soporte, por capa y con cada control (o200k_base).
   - contexto_reales_s6.json: las notas de cierre reales de Claude Haiku 5.5 con cada control, y los resúmenes.
   - conocimiento_s6.json: los documentos, los fragmentos, las búsquedas BM25 y la cuenta de costo.
   - conocimiento_reales_s6.json: las respuestas reales con cita y la memoria entre conversaciones.
   Si vuelves a correr los ejemplos, vuelve a compilar (programas/README.md). */
import C from '../../ejemplos/datos/contexto_s6.json';
import CR from '../../ejemplos/datos/contexto_reales_s6.json';
import K from '../../ejemplos/datos/conocimiento_s6.json';
import KR from '../../ejemplos/datos/conocimiento_reales_s6.json';

export { C, CR, K, KR };

/* Las capas del contexto, con el mismo color en todos los programas de la sesión. */
export const CAPAS = [
  { id: 'instrucciones', nombre: 'Instrucciones', c: 'var(--t2)' },
  { id: 'memoria', nombre: 'Memoria', c: 'var(--t3)' },
  { id: 'resumen', nombre: 'Resumen', c: 'var(--t6)' },
  { id: 'conversacion', nombre: 'Conversación', c: 'var(--t1)' },
  { id: 'resultados', nombre: 'Resultados de herramientas', c: 'var(--t4)' },
];
export const capa = (id) => CAPAS.find((x) => x.id === id);
export const COLOR_DOCUMENTOS = 'var(--t5)';

/* Precios de Claude Haiku 5.5, USD por millón de tokens (Anexo G.1). Por encima de 100 000 tokens de entrada,
   toda la solicitud paga la tarifa larga. */
export const PRECIOS = C.precios;
export const UMBRAL = PRECIOS.umbral;
export const VENTANA_HAIKU = 1000000; // 1M tokens, incluida la respuesta (documentación de Anthropic, 2 dic 2026)

export function costo(entrada, salida = 0) {
  const larga = entrada > UMBRAL;
  const pe = larga ? PRECIOS.entrada_larga : PRECIOS.entrada;
  const ps = larga ? PRECIOS.salida_larga : PRECIOS.salida;
  return (entrada * pe + salida * ps) / 1e6;
}

/* Dólares con punto decimal y los decimales que hagan falta. */
export function usd(n, dec) {
  if (dec == null) dec = n >= 0.1 ? 3 : n >= 0.01 ? 4 : n >= 0.001 ? 4 : 5;
  return `USD ${n.toFixed(dec)}`;
}

export const FECHA_REAL = CR.fecha; // la fecha de las corridas reales
export const marcaReal = () => `Real · Claude Haiku 5.5 · ${FECHA_REAL}`;

/* Los pasos de la conversación de soporte con cada control. */
export const PASOS = C.pasos;
export const RESPUESTAS = CR.respuestas;
export const DATOS_CLAVE = C.datos_clave;

/* Las búsquedas, las respuestas con cita y la memoria. */
export const BUSQUEDAS = K.busquedas;
export const RESPUESTAS_RAG = KR.respuestas;
export const MEMORIA = KR.memoria;
export const CUENTA = K.costo;

/* Las cifras publicadas, con su fuente. */
export const CIFRAS = {
  // Liu et al. (2024): 20 documentos. Posiciones 1, 5, 10, 15 y 20 de la Tabla 6 (arXiv v3);
  // closed-book de la Tabla 1 (TACL). Exactitud en %.
  liu: {
    posiciones: [1, 5, 10, 15, 20],
    modelos: [
      { nombre: 'GPT-3.5-Turbo', valores: [75.8, 57.2, 53.8, 55.4, 63.2], sinDocumentos: 56.1, c: 'var(--t1)' },
      { nombre: 'Claude-1.3', valores: [59.9, 55.9, 56.8, 57.2, 60.1], sinDocumentos: 48.3, c: 'var(--t3)' },
    ],
  },
  // Li et al. (2024), Tabla 1 y Fig. 1: promedio de 9 conjuntos. Tokens frente al contexto largo (= 100 %).
  li: [
    { modelo: 'Gemini-1.5-Pro', largo: 49.7, rag: 37.33, autoruta: 46.41, tokensAutoruta: 38 },
    { modelo: 'GPT-4O', largo: 48.67, rag: 32.6, autoruta: 48.89, tokensAutoruta: 61 },
    { modelo: 'GPT-3.5-Turbo', largo: 32.07, rag: 30.33, autoruta: 35.32, tokensAutoruta: 39 },
  ],
  tokensRag: 17,
};
