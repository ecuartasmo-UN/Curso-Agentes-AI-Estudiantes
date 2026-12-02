/* Los datos de los programas de la sesión 7.
   Salen de ejemplos/datos/programas_s7.json, que junta lo necesario de las corridas reales y simuladas:
   - el enrutador y el supervisor con Claude Haiku 5.5 (orquestacion_s7.py --en-vivo);
   - la pausa de la aprobación humana y el filtro de datos personales, con un modelo simulado (seguridad_s7.py);
   - el resumen de los dos ataques contra Claude Haiku 5.5 (seguridad_s7.py --en-vivo).
   Si vuelves a correr los ejemplos, corre para_programas_s7.py y compila de nuevo. */
import programas from '../../ejemplos/datos/programas_s7.json';

export const D = programas;

/* Formato de fecha para las marcas: 2026-12-02 → 2 de diciembre de 2026. */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fechaLarga(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

/* Marca de un dato real: modelo y fecha. Va en la diapositiva, no solo en las notas. */
export function MarcaReal({ texto }) {
  return <span className="marca-real">{texto || `Real · ${D.modelo} · ${D.fecha}`}</span>;
}

/* Marca de un dato ilustrativo o simulado. */
export function Marca({ tipo = 'ilustrativo', texto }) {
  const rotulo = texto || (tipo === 'simulado' ? 'Simulado' : 'Ilustrativo');
  return <span className={tipo === 'simulado' ? 'marca-simulado' : 'marca-ilustrativo'}>{rotulo}</span>;
}
