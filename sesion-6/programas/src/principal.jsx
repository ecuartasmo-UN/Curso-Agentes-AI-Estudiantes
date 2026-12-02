/* Monta los programas de la sesión 6 en las diapositivas o en su página propia.
   - En una presentación de reveal.js: cada <div data-programa="nombre"> recibe sus pasos como fragmentos
     invisibles. El docente solo presiona la flecha; al retroceder, el paso se deshace.
   - En una página sola (programas/*.html): el programa trae sus botones de Anterior y Siguiente.
   - Con movimiento reducido, sin 3D o al imprimir: el programa muestra su estado final completo.
   Este archivo se compila con esbuild a un IIFE (ver programas/README.md). Debe cargarse antes de deck.js.
   La estructura viene de las sesiones 2 a 5. */
import { cargarFuentes } from './comun.jsx';
import { MapaSesion, Minimapa, AbrirModel } from './mapa.jsx';
import { VentanaSeLlena, CurvaU, CuatroFallas, Controles, DemoVentana } from './contexto.jsx';
import { CuatroEstrategias, RagCita, RagVsLargo, TiposMemoria, MemoriaConversaciones, PruebasCapa5 } from './conocimiento.jsx';

const { useState, useEffect } = React;

/* Nombre del programa → componente y número de pasos (clics). */
export const REGISTRO = {
  minimapa: { componente: Minimapa, pasos: 0 },
  'abrir-model': { componente: AbrirModel, pasos: 1, titulo: 'El nodo model, por dentro' },
  'mapa-61': { componente: MapaSesion, pasos: 1, titulo: 'El mapa de la sesión', props: { modo: '61' } },
  'mapa-62': { componente: MapaSesion, pasos: 1, titulo: 'El mapa de la sesión', props: { modo: '62' } },
  'mapa-sintesis': { componente: MapaSesion, pasos: 0, titulo: 'Síntesis', props: { modo: 'sintesis' } },
  // Bloque 6.1
  'ventana-se-llena': { componente: VentanaSeLlena, pasos: 5, titulo: 'La ventana se llena' },
  'curva-u': { componente: CurvaU, pasos: 3, titulo: 'Perdido en el medio' },
  'cuatro-fallas': { componente: CuatroFallas, pasos: 4, titulo: 'Cuatro fallas' },
  controles: { componente: Controles, pasos: 5, titulo: 'Recortar, resumir, limitar' },
  'demo-ventana': { componente: DemoVentana, pasos: 0, titulo: 'Demostración: cuánto ocupa un texto' },
  // Bloque 6.2
  'cuatro-estrategias': { componente: CuatroEstrategias, pasos: 4, titulo: 'Cuatro estrategias' },
  'rag-cita': { componente: RagCita, pasos: 4, titulo: 'Una pregunta, sus fragmentos y su cita' },
  'rag-vs-largo': { componente: RagVsLargo, pasos: 3, titulo: 'La cuenta del costo' },
  'tipos-memoria': { componente: TiposMemoria, pasos: 3, titulo: 'Tres tipos de memoria' },
  'memoria-conversaciones': { componente: MemoriaConversaciones, pasos: 4, titulo: 'La memoria entre conversaciones' },
  'pruebas-capa5': { componente: PruebasCapa5, pasos: 5, titulo: 'Las pruebas de la capa 5' },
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
          <button type="button" onClick={(e) => { setPaso((k) => Math.max(0, k - 1)); e.currentTarget.blur(); }} disabled={paso === 0}>
            ← Anterior
          </button>
          <span>
            Paso <b>{paso}</b> de {def.pasos}
          </span>
          <button type="button" onClick={(e) => { setPaso((k) => Math.min(def.pasos, k + 1)); e.currentTarget.blur(); }} disabled={paso === def.pasos}>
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

window.ProgramasS6 = { REGISTRO, actualizar };
montar();
