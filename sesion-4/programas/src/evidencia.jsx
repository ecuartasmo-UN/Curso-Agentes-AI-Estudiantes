/* La evidencia del bloque 4.2, dibujada con las cifras publicadas:
   - CostoAciertos: Kapoor et al. (2025), AI Agents That Matter, tabla A1 (HumanEval, 164 problemas, 5 corridas,
     precios de abril de 2024). https://arxiv.org/abs/2407.01502 · versión de TMLR con licencia CC BY 4.0.
   - PasosProduccion: Pan et al. (2026), Measuring Agents in Production, figura 7(a), N = 60 respuestas.
     https://arxiv.org/abs/2512.04123 (v4, CC BY 4.0).
   Los gráficos son del curso: redibujan las cifras con los colores del tema. */
import { useFuentes, Pie, ver } from './comun.jsx';

/* ---------------------------------------------------------------- costo frente a aciertos (Kapoor et al.) */
const PUNTOS = [
  { nombre: 'LATS (GPT-4)', tipo: 'complejo', costo: 134.5, acierto: 88.0, dx: -14, ancla: 'end', dy: 18 },
  { nombre: 'LDB (GPT-4)', tipo: 'complejo', costo: 6.36, acierto: 93.3, dx: 14 },
  { nombre: 'Reflexion (GPT-4)', tipo: 'complejo', costo: 3.9, acierto: 87.8, dx: 14, dy: 4 },
  { nombre: 'Warming (GPT-4)', tipo: 'simple', costo: 2.45, acierto: 93.2, dx: -14, dy: -12, ancla: 'end' },
  { nombre: 'Retry (GPT-4)', tipo: 'simple', costo: 2.51, acierto: 92.0, dx: -14, dy: 8, ancla: 'end' },
  { nombre: 'Escalation', tipo: 'simple', costo: 0.27, acierto: 85.0, dx: 14 },
  { nombre: 'GPT-4 solo', tipo: 'modelo', costo: 1.93, acierto: 89.6, dx: -12, dy: 14, ancla: 'end' },
  { nombre: 'GPT-3.5 solo', tipo: 'modelo', costo: 0.05, acierto: 73.9, dx: 14 },
];
const TIPOS = {
  complejo: { rotulo: 'Agente complejo', c: 'var(--alerta)' },
  simple: { rotulo: 'Línea base simple', c: 'var(--exito)' },
  modelo: { rotulo: 'Modelo sin agente', c: 'var(--texto-tenue)' },
};
const PIE_KAPOOR = [
  'Cada punto es una forma de resolver HumanEval: su costo total y su acierto promedio.',
  'Los agentes complejos: LATS acierta el 88 % y cuesta USD 134.50.',
  'Las líneas base simples, como reintentar, aciertan lo mismo o más por una fracción del costo.',
];

export function CostoAciertos({ paso = 0, final }) {
  useFuentes();
  const p = final ? 2 : paso;
  const W = 820;
  const H = 300;
  const x0 = 90;
  const y0 = 24;
  const lmin = Math.log10(0.03);
  const lmax = Math.log10(300);
  const X = (c) => x0 + ((Math.log10(c) - lmin) / (lmax - lmin)) * W;
  const Y = (a) => y0 + H - ((a - 70) / 30) * H;
  const brilla = (t) => (p === 1 && t === 'complejo') || (p >= 2 && t === 'simple') || (final && t !== 'modelo');
  return (
    <div className="programa-cuerpo costo-aciertos">
      <svg className="diagrama" viewBox="0 0 960 400" role="img" aria-label="Costo total frente a acierto de varios agentes en HumanEval, según Kapoor et al.">
        {[70, 80, 90, 100].map((a) => (
          <g key={a}>
            <line x1={x0} y1={Y(a)} x2={x0 + W} y2={Y(a)} className="rejilla" />
            <text x={x0 - 12} y={Y(a)} textAnchor="end" dominantBaseline="central" fontSize={15} className="t-suave">{a} %</text>
          </g>
        ))}
        {[0.1, 1, 10, 100].map((c) => (
          <g key={c}>
            <line x1={X(c)} y1={y0} x2={X(c)} y2={y0 + H} className="rejilla" />
            <text x={X(c)} y={y0 + H + 22} textAnchor="middle" dominantBaseline="central" fontSize={15} className="t-suave">{c < 1 ? c.toFixed(1) : c}</text>
          </g>
        ))}
        <text x={x0 + W / 2} y={y0 + H + 52} textAnchor="middle" dominantBaseline="central" fontSize={16} className="t-suave">costo total en USD (escala logarítmica)</text>
        <text x={22} y={y0 + H / 2} textAnchor="middle" dominantBaseline="central" fontSize={16} className="t-suave" transform={`rotate(-90 22 ${y0 + H / 2})`}>acierto</text>
        {PUNTOS.map((q) => {
          const t = TIPOS[q.tipo];
          const on = brilla(q.tipo);
          return (
            <g key={q.nombre} className={`punto-kapoor ${on ? 'encendido' : p > 0 && !final ? 'apagado' : ''}`}>
              <circle cx={X(q.costo)} cy={Y(q.acierto)} r={on ? 10 : 8} fill={t.c} />
              <text x={X(q.costo) + q.dx} y={Y(q.acierto) + (q.dy || 0)} textAnchor={q.ancla || 'start'} dominantBaseline="central" fontSize={15} fontWeight={600}>
                {q.nombre}
              </text>
            </g>
          );
        })}
        <g className={ver(p >= 2)}>
          <path d={`M${X(2.45)} ${Y(93.2) - 12} V${Y(97.6)} H${X(134.5)} V${Y(88) - 12}`} className="arista punteada corchete" fill="none" />
          <rect x={X(17) - 196} y={Y(97.6) - 15} width={392} height={30} rx={15} className="pastilla-corchete" />
          <text x={X(17)} y={Y(97.6)} textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={700} className="t-acento">LATS: unas 55 veces el costo, 5 puntos menos</text>
        </g>
      </svg>
      <div className="leyenda-puntos">
        {Object.entries(TIPOS).map(([k, t]) => (
          <span key={k}><i style={{ background: t.c }} />{t.rotulo}</span>
        ))}
      </div>
      <Pie textos={PIE_KAPOOR} paso={p} />
    </div>
  );
}

/* ---------------------------------------------------------------- pasos antes de una intervención (Pan et al.) */
const PASOS_PROD = [
  { rotulo: '1 a 4', n: 28 },
  { rotulo: '5 a 10', n: 13 },
  { rotulo: 'decenas', n: 10 },
  { rotulo: 'cientos', n: 3 },
  { rotulo: 'miles', n: 2 },
  { rotulo: 'sin límite', n: 4 },
];

export function PasosProduccion() {
  const total = PASOS_PROD.reduce((s, x) => s + x.n, 0);
  const max = Math.max(...PASOS_PROD.map((x) => x.n));
  return (
    <div className="programa-cuerpo pasos-produccion">
      <div className="pp-barras" role="img" aria-label="Pasos que da un agente en producción antes de que intervenga una persona">
        {PASOS_PROD.map((x, i) => (
          <div key={x.rotulo} className={`pp-columna ${i < 2 ? 'pp-mayoria' : ''}`}>
            <b>{x.n}</b>
            <span className="pp-barra" style={{ height: `${(x.n / max) * 100}%` }} />
            <small>{x.rotulo}</small>
          </div>
        ))}
      </div>
      <p className="pp-eje">pasos antes de que intervenga una persona · {total} respuestas</p>
    </div>
  );
}
