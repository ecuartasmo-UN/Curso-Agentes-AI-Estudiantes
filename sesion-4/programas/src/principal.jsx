/* Monta los programas de la sesión 4 en las diapositivas o en su página propia.
   - En una presentación de reveal.js: cada <div data-programa="nombre"> recibe sus pasos como fragmentos
     invisibles. El docente solo presiona la flecha; al retroceder, el paso se deshace.
   - En una página sola (programas/*.html): el programa trae sus botones de Anterior y Siguiente.
   - Con movimiento reducido, sin 3D o al imprimir: el programa muestra su estado final completo.
   Este archivo se compila con esbuild a un IIFE (ver programas/README.md). Debe cargarse antes de deck.js.
   La estructura viene de las sesiones 2 y 3. */
import { cargarFuentes } from './comun.jsx';
import { MapaSesion, Minimapa } from './mapa.jsx';
import {
  LlamadaACiclo, AgenteEntorno, ResultadosReAct, PercibirDecidirActuar, PensarActuarObservar, ArmarAgente, CodigoAgente,
  GrafoAgente, TrazaPasoAPaso, TokensPorPaso, TresTrazas, CostoBucle, DemoLimite,
} from './agente.jsx';
import { TresFormas, ConstruirGrafo, LeerGrafo, FlujoYAgente, CuentaErrores, ArbolEvidencia, GrafoProyecto, PruebasCapa3 } from './espectro.jsx';
import { CostoAciertos, PasosProduccion } from './evidencia.jsx';

const { useState, useEffect } = React;

/* Nombre del programa → componente y número de pasos (clics). */
export const REGISTRO = {
  'mapa-41': { componente: MapaSesion, pasos: 1, titulo: 'El mapa de la sesión', props: { modo: '41' } },
  'mapa-42': { componente: MapaSesion, pasos: 1, titulo: 'El mapa de la sesión', props: { modo: '42' } },
  'mapa-sintesis-41': { componente: MapaSesion, pasos: 0, titulo: 'Síntesis', props: { modo: 'sintesis' } },
  'mapa-sintesis-42': { componente: MapaSesion, pasos: 0, titulo: 'Síntesis', props: { modo: '42', completo: true } },
  minimapa: { componente: Minimapa, pasos: 0 },
  // Bloque 4.1
  'llamada-ciclo': { componente: LlamadaACiclo, pasos: 1, titulo: 'De una llamada a un ciclo' },
  'agente-entorno': { componente: AgenteEntorno, pasos: 0, titulo: 'Un agente y su entorno' },
  'percibir-decidir-actuar': { componente: PercibirDecidirActuar, pasos: 5, titulo: 'Percibir, decidir, actuar' },
  'resultados-react': { componente: ResultadosReAct, pasos: 0, titulo: 'Lo que midió ReAct' },
  'pensar-actuar-observar': { componente: PensarActuarObservar, pasos: 5, titulo: 'Pensar, actuar, observar' },
  'armar-agente': { componente: ArmarAgente, pasos: 5, titulo: 'Armar un agente' },
  'codigo-agente': { componente: CodigoAgente, pasos: 5, titulo: 'El código de un agente' },
  'traza-paso': { componente: TrazaPasoAPaso, pasos: 5, titulo: 'La traza paso a paso' },
  'tokens-paso': { componente: TokensPorPaso, pasos: 3, titulo: 'Los tokens crecen en cada paso' },
  'grafo-agente': { componente: GrafoAgente, pasos: 1, titulo: 'El grafo por dentro' },
  'tres-trazas': { componente: TresTrazas, pasos: 6, titulo: 'Tres ciclos con paradas (break)' },
  'costo-bucle': { componente: CostoBucle, pasos: 4, titulo: 'Lo que cuesta un bucle' },
  'demo-limite': { componente: DemoLimite, pasos: 0, titulo: 'Demostración: el límite de pasos' },
  // Bloque 4.2
  'tres-formas': { componente: TresFormas, pasos: 5, titulo: 'La misma tarea, tres formas' },
  'construir-grafo': { componente: ConstruirGrafo, pasos: 6, titulo: 'Construir un grafo' },
  'leer-grafo': { componente: LeerGrafo, pasos: 7, titulo: 'Leer un grafo corto' },
  'flujo-agente': { componente: FlujoYAgente, pasos: 2, titulo: 'Un agente también es un grafo' },
  'cuenta-errores': { componente: CuentaErrores, pasos: 4, titulo: 'La cuenta de los errores' },
  'errores-taller': { componente: CuentaErrores, pasos: 4, titulo: 'La cuenta de los errores', props: { interactivo: true } },
  'costo-aciertos': { componente: CostoAciertos, pasos: 2, titulo: 'Más complejo no siempre es mejor' },
  'pasos-produccion': { componente: PasosProduccion, pasos: 0, titulo: 'Los agentes en producción' },
  'arbol-evidencia': { componente: ArbolEvidencia, pasos: 4, titulo: 'El árbol con evidencia' },
  'grafo-proyecto': { componente: GrafoProyecto, pasos: 0, titulo: 'El grafo del proyecto: un ejemplo' },
  'pruebas-capa3': { componente: PruebasCapa3, pasos: 5, titulo: 'Las pruebas de la capa 3' },
};

const clases = () => document.documentElement.classList;
const imprimiendo = () => clases().contains('print-pdf') || /print-pdf/.test(window.location.search);
const modoFinal = () => clases().contains('movimiento-reducido') || clases().contains('sin-3d') || imprimiendo();
const modoQuieto = () => clases().contains('movimiento-reducido') || imprimiendo();

const montajes = [];

function dibujar(m) {
  const C = m.def.componente;
  m.raiz.render(<C paso={m.paso} final={m.final} quieto={m.quieto} base={m.base} {...(m.def.props || {})} {...m.extra} />);
}

/* Página sola: el programa con sus propios controles. Las flechas del teclado también avanzan. */
function Solo({ def, base, extra, final, quieto }) {
  const [paso, setPaso] = useState(final ? def.pasos : 0);
  useEffect(() => {
    const tecla = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (/input|textarea|select|button/i.test(tag)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setPaso((k) => Math.min(def.pasos, k + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setPaso((k) => Math.max(0, k - 1));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [def.pasos]);
  const C = def.componente;
  return (
    <div className="solo-programa">
      {def.pasos > 0 ? (
        <div className="solo-controles">
          <button type="button" onClick={() => setPaso((k) => Math.max(0, k - 1))} disabled={paso === 0}>
            ← Anterior
          </button>
          <span>
            Paso <b>{paso}</b> de {def.pasos}
          </span>
          <button type="button" onClick={() => setPaso((k) => Math.min(def.pasos, k + 1))} disabled={paso === def.pasos}>
            Siguiente →
          </button>
        </div>
      ) : null}
      <C paso={paso} final={final} quieto={quieto} base={base} {...(def.props || {})} {...extra} />
    </div>
  );
}

function actualizar() {
  montajes.forEach((m) => {
    if (m.final || !m.seccion) return;
    const n = m.seccion.querySelectorAll(`.fragment.visible[data-paso="${m.nombre}"]`).length;
    if (n !== m.paso) {
      m.paso = n;
      dibujar(m);
    }
  });
}

function montar() {
  if (!window.React || !window.ReactDOM) {
    console.error('Falta React: revisa assets/vendor/react-18.3.1.');
    return;
  }
  cargarFuentes();
  const revealEl = document.querySelector('.reveal');
  const conReveal = !!(window.Reveal && revealEl);
  const final = modoFinal();
  const quieto = modoQuieto();
  document.querySelectorAll('[data-programa]').forEach((el) => {
    const nombre = el.getAttribute('data-programa');
    const def = REGISTRO[nombre];
    if (!def) {
      console.error(`Programa desconocido: ${nombre}`);
      return;
    }
    const extra = {};
    if (el.dataset.resaltar) extra.resaltar = el.dataset.resaltar;
    const base = el.dataset.base || 'assets/';
    const raiz = ReactDOM.createRoot(el);
    el.classList.add('programa-montado');
    if (!conReveal) {
      raiz.render(<Solo def={def} base={base} extra={extra} final={final} quieto={quieto} />);
      return;
    }
    const seccion = el.closest('section');
    // Los pasos del programa son fragmentos invisibles al final de su diapositiva.
    if (seccion && !final && def.pasos > 0) {
      for (let k = 0; k < def.pasos; k++) {
        const s = document.createElement('span');
        s.className = 'fragment paso-programa';
        s.setAttribute('data-paso', nombre);
        s.setAttribute('aria-hidden', 'true');
        seccion.appendChild(s);
      }
    }
    const m = { el, nombre, seccion, def, raiz, paso: final ? def.pasos : 0, final, quieto, base, extra };
    montajes.push(m);
    dibujar(m);
  });
  if (conReveal) {
    ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden', 'overviewhidden'].forEach((ev) => revealEl.addEventListener(ev, actualizar));
  }
}

window.ProgramasS4 = { REGISTRO, actualizar };
montar();
