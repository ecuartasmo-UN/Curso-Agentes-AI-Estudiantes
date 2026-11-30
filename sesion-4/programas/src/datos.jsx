/* Datos de los programas de la sesión 4. esbuild empaqueta estos JSON dentro de assets/js/programas.js.
   - agente_s4.json sale de ejemplos/agente_s4.py: las trazas del asistente de dependencias de FotoNube,
     el grafo real de create_agent y los mensajes reales de los límites.
   - triaje_s4.json sale de ejemplos/triaje_s4.py: el grafo corto de 12 líneas y las tres formas del triaje.
   - cuentas_s4.json sale de ejemplos/cuentas_s4.py: la curva de p^n y el costo de un bucle.
   Los pasos, las rutas, los grafos y los mensajes de error son reales: los produce LangChain al correr.
   Las respuestas del modelo son simuladas salvo que el JSON diga modo «en_vivo».
   Los tokens se cuentan con tiktoken y o200k_base. */
import AG from '../../ejemplos/datos/agente_s4.json';
import TR from '../../ejemplos/datos/triaje_s4.json';
import CU from '../../ejemplos/datos/cuentas_s4.json';

export { AG, TR, CU };

export const PRECIOS = AG.precios_usd_millon;

/* Dinero con punto decimal y los decimales que pide cada cifra. */
export function usd(n, dec = 6) {
  return `USD ${Number(n).toFixed(dec)}`;
}

export const costo = (entrada, salida) => (entrada * PRECIOS.entrada + salida * PRECIOS.salida) / 1e6;

/* La marca de una traza: real (con su modelo y su fecha) o simulada. */
export function marcaTraza(traza) {
  return traza && traza.modo === 'en_vivo' ? `Real · Claude Haiku 5.5 · ${AG.fecha}` : 'Simulada';
}

export const TRAZAS = AG.trazas;
export const INSTRUCCIONES = AG.instrucciones;
export const TOKENS_FIJOS = AG.tokens_instrucciones + AG.tokens_herramientas;
export const MENSAJES_REALES = AG.mensajes_reales;
