# Programas de la sesión 7

Los programas son componentes de React que animan los dos bloques de la sesión. Siguen la forma de construir de las sesiones 2 a 6: JSX compilado con esbuild a un solo archivo, sin módulos ES y sin internet.

## Qué hay en esta carpeta

| Archivo | Qué contiene |
|---|---|
| `src/principal.jsx` | Monta cada programa en su diapositiva y conecta sus pasos con reveal.js. |
| `src/comun.jsx` | Piezas comunes de las sesiones 2 a 6: colores, medición de texto, partículas y el pie de cada paso. |
| `src/grafo.jsx` | Nodos con su texto medido y flechas que tocan el borde de cada nodo, con su rótulo y su punta. |
| `src/datos.jsx` | Lee `ejemplos/datos/programas_s7.json` y define las marcas de real, simulado e ilustrativo. |
| `src/mapa.jsx` | El mapa de la sesión: el agente completo, con sus filtros, su enrutador, sus subagentes y su aprobación. También el mapa pequeño de cada parte. |
| `src/orquestacion.jsx` | Los programas del bloque 7.1: los patrones, el supervisor, la balanza, las fallas, las tres formas y el grafo final. |
| `src/seguridad.jsx` | Los programas del 7.2: los guardrails, la aprobación, el README, las tres propiedades, la demostración y las pruebas. |
| `patrones.html`, `supervisor.html`, `aprobar.html`, `readme.html` y `trifecta.html` | Cinco programas en su propia página, para explorar en casa. |
| `compilar.sh` | El comando que compila todo. |

## Cómo se compila

Necesitas Node.js 18 o posterior. Desde la carpeta de la sesión:

```sh
python ejemplos/para_programas_s7.py   # si volviste a correr los ejemplos
sh programas/compilar.sh
```

- `npx` descarga esbuild 0.28.2 (licencia MIT) a su caché, fuera del repositorio.
- El resultado es un solo archivo IIFE, sin módulos ES: `assets/js/programas.js`. Chrome bloquea los módulos al abrir archivos locales.
- Los programas usan React 18.3.1 como variable global. Sus builds UMD están en `assets/vendor/react-18.3.1/`.
- Los datos entran al archivo compilado desde `ejemplos/datos/programas_s7.json`. Ese archivo junta lo que los programas necesitan de las corridas.

## Cómo funcionan en las diapositivas

- Cada programa se monta en un `<div data-programa="nombre">`.
- `principal.jsx` agrega a la diapositiva un fragmento invisible por cada paso. El docente solo presiona la flecha; al retroceder, el paso se deshace.
- La demostración de las tres propiedades tiene botones. Cada botón suelta el foco después del clic, así las flechas siguen cambiando de diapositiva.
- Los colores son variables del tema. El programa cambia con el botón de tema.
- Con movimiento reducido, sin 3D (`?sin3d=1`) o al imprimir, el programa muestra su estado final completo y no agrega pasos.
- `programas.js` debe cargarse antes de `deck.js`, que inicia reveal.js.

## Cómo se prueban

Abre cada presentación en Chrome y recorre cada paso. Prueba también `?tema=claro` y `?sin3d=1&movimiento=reducido`, y cada página de esta carpeta.

La consola no debe mostrar errores. Los programas no piden ningún archivo de internet.
