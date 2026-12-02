/* Piezas para dibujar grafos en SVG: nodos con su texto medido y flechas que tocan el borde de cada nodo.
   Lecciones de las sesiones 1 a 3:
   - todo texto cabe en su recuadro y va centrado, con dominant-baseline="central";
   - cada flecha toca los recuadros que une y lleva su punta;
   - dos flechas entre los mismos nodos van en curvas separadas, cada una con su rótulo.
   Un nodo es un objeto con su centro y su tamaño: { x, y, w, h, forma }.
   Las formas son 'rect', 'pildora', 'rombo' y 'circulo'. */
import { ancho } from './comun.jsx';

export const nodo = (x, y, w, h, forma = 'rect') => ({ x, y, w, h, forma });

/* El punto del borde de un nodo en la dirección de otro punto. */
export function puntoBorde(n, hacia) {
  const dx = hacia.x - n.x;
  const dy = hacia.y - n.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const a = n.w / 2;
  const b = n.h / 2;
  if (n.forma === 'rombo') {
    const t = 1 / (Math.abs(ux) / a + Math.abs(uy) / b);
    return { x: n.x + ux * t, y: n.y + uy * t };
  }
  if (n.forma === 'circulo') {
    return { x: n.x + ux * a, y: n.y + uy * a };
  }
  // Rectángulo: el primer lado que cruza el rayo.
  const tx = Math.abs(ux) > 1e-9 ? a / Math.abs(ux) : Infinity;
  const ty = Math.abs(uy) > 1e-9 ? b / Math.abs(uy) : Infinity;
  let t = Math.min(tx, ty);
  if (n.forma === 'pildora') {
    // Cápsula: lados rectos arriba y abajo, semicírculos de radio b en los extremos.
    const recto = a - b;
    const px = ux * t;
    if (Math.abs(px) > recto) {
      const cx = Math.sign(ux) * recto;
      // |(ux t - cx, uy t)| = b  →  t² - 2 ux cx t + cx² - b² = 0
      const B = -2 * ux * cx;
      const C = cx * cx - b * b;
      const disc = Math.max(0, B * B - 4 * C);
      t = (-B + Math.sqrt(disc)) / 2;
    }
  }
  return { x: n.x + ux * t, y: n.y + uy * t };
}

/* Ajusta el tamaño de letra para que el texto quepa en un ancho. */
export function pxQueCabe(texto, px, anchoMax, peso = 600, familia = 'Inter') {
  const w = ancho(texto, px, peso, familia);
  return w > anchoMax ? Math.floor((px * anchoMax) / w) : px;
}

/* Un nodo con su título (una o varias líneas) y un subtítulo opcional. */
export function Nodo({ n, titulo, sub, clase = '', px = 21, pxSub = 15, estilo, familia = 'Space Grotesk', pesoTitulo = 700 }) {
  const lineas = Array.isArray(titulo) ? titulo : [titulo];
  const margen = n.forma === 'rombo' ? n.w * 0.26 : n.forma === 'pildora' ? n.h * 0.45 : 16;
  const util = n.w - 2 * margen;
  const pxT = Math.min(...lineas.map((l) => pxQueCabe(l, px, util, pesoTitulo, familia)));
  const subLineas = sub ? (Array.isArray(sub) ? sub : [sub]) : [];
  const pxS = subLineas.length ? Math.min(...subLineas.map((l) => pxQueCabe(l, pxSub, util, 500))) : pxSub;
  const altoTitulo = lineas.length * pxT * 1.18;
  const altoSub = subLineas.length * pxS * 1.25;
  const total = altoTitulo + (subLineas.length ? altoSub + 4 : 0);
  const y0 = n.y - total / 2;
  let forma;
  if (n.forma === 'rombo') {
    forma = <polygon points={`${n.x},${n.y - n.h / 2} ${n.x + n.w / 2},${n.y} ${n.x},${n.y + n.h / 2} ${n.x - n.w / 2},${n.y}`} />;
  } else if (n.forma === 'circulo') {
    forma = <circle cx={n.x} cy={n.y} r={n.w / 2} />;
  } else {
    const rx = n.forma === 'pildora' ? n.h / 2 : 14;
    forma = <rect x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx={rx} />;
  }
  return (
    <g className={`nodo ${clase}`} style={estilo}>
      {forma}
      {lineas.map((l, k) => (
        <text key={`t${k}`} x={n.x} y={y0 + pxT * 1.18 * (k + 0.5)} textAnchor="middle" dominantBaseline="central"
          fontSize={pxT} fontWeight={pesoTitulo} className="t-titulo" style={{ fontFamily: `"${familia}", sans-serif` }}>
          {l}
        </text>
      ))}
      {subLineas.map((l, k) => (
        <text key={`s${k}`} x={n.x} y={y0 + altoTitulo + 4 + pxS * 1.25 * (k + 0.5)} textAnchor="middle" dominantBaseline="central"
          fontSize={pxS} fontWeight={500} className="t-suave">
          {l}
        </text>
      ))}
    </g>
  );
}

/* Las puntas de flecha de un SVG. Cada SVG define las suyas con su id:
   id (tenue), id-a (acento) e id-b (acento-2), para que la punta tenga el color de su flecha. */
function Marca({ id, clase }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0 0 10 5 0 10z" className={clase} />
    </marker>
  );
}
export function Punta({ id }) {
  return (
    <>
      <Marca id={id} clase="relleno-tenue" />
      <Marca id={`${id}-a`} clase="relleno-acento" />
      <Marca id={`${id}-b`} clase="relleno-acento-2" />
    </>
  );
}
const puntaDe = (idPunta, clase) => (/flecha-encendida-2/.test(clase) ? `${idPunta}-b` : /flecha-encendida/.test(clase) ? `${idPunta}-a` : idPunta);

/* Geometría de una flecha entre dos nodos: recta, o curva si curva ≠ 0 (desvío perpendicular, en px). */
export function caminoFlecha(de, a, curva = 0) {
  const mx = (de.x + a.x) / 2;
  const my = (de.y + a.y) / 2;
  const dx = a.x - de.x;
  const dy = a.y - de.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const c = { x: mx + nx * curva, y: my + ny * curva };
  const p1 = puntoBorde(de, curva ? c : a);
  const p2 = puntoBorde(a, curva ? c : de);
  const d = curva ? `M${p1.x} ${p1.y} Q${c.x} ${c.y} ${p2.x} ${p2.y}` : `M${p1.x} ${p1.y} L${p2.x} ${p2.y}`;
  const medio = curva
    ? { x: 0.25 * p1.x + 0.5 * c.x + 0.25 * p2.x, y: 0.25 * p1.y + 0.5 * c.y + 0.25 * p2.y }
    : { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  return { d, p1, p2, c, medio, normal: { x: nx, y: ny } };
}

/* Una flecha con su rótulo opcional. El rótulo va en una pastilla, al lado del medio de la flecha. */
export function Flecha({ de, a, curva = 0, rotulo, idPunta, clase = '', punteada = false, desplazar = { x: 0, y: 0 }, pxRotulo = 15, estilo }) {
  const g = caminoFlecha(de, a, curva);
  const anchoR = rotulo ? ancho(rotulo, pxRotulo, 600) + 16 : 0;
  const cx = g.medio.x + desplazar.x;
  const cy = g.medio.y + desplazar.y;
  return (
    <g className={`flecha ${clase}`} style={estilo}>
      <path d={g.d} className={`arista ${punteada ? 'punteada' : ''}`} markerEnd={`url(#${puntaDe(idPunta, clase)})`} fill="none" />
      {rotulo ? (
        <g className="rotulo-flecha">
          <rect x={cx - anchoR / 2} y={cy - pxRotulo * 0.85} width={anchoR} height={pxRotulo * 1.7} rx={pxRotulo * 0.85} />
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={pxRotulo} fontWeight={600}>
            {rotulo}
          </text>
        </g>
      ) : null}
    </g>
  );
}

/* Un chip de texto suelto, centrado en (x, y). */
export function Chip({ x, y, texto, px = 15, clase = '' }) {
  const w = ancho(texto, px, 700) + 22;
  return (
    <g className={`chip ${clase}`}>
      <rect x={x - w / 2} y={y - px * 0.95} width={w} height={px * 1.9} rx={px * 0.95} />
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={px} fontWeight={700}>
        {texto}
      </text>
    </g>
  );
}
