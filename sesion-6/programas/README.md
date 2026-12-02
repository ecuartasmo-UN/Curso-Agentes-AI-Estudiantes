# Programas de la sesión 6

Los programas son componentes de React que animan los dos bloques de la sesión. Siguen la forma de construir de las sesiones 2 a 5: JSX compilado con esbuild a un solo archivo, sin módulos ES y sin internet.

## Qué hay en esta carpeta

| Archivo | Qué contiene |
|---|---|
| `src/principal.jsx` | Monta cada programa en su diapositiva y conecta sus pasos con reveal.js. |
| `src/comun.jsx` | Piezas comunes de las sesiones 2 a 5: colores, medición de texto, partículas y el pie de cada paso. |
| `src/grafo.jsx` | Nodos con su texto medido y flechas que tocan el borde de cada nodo, con su rótulo y su punta. |
| `src/datos.jsx` | Lee los JSON de `ejemplos/datos/`, define el color de cada capa y guarda las cifras publicadas. |
| `src/mapa.jsx` | El mapa de la sesión: la ventana de un paso, sus capas y sus controles. También el nodo model que se abre y el mapa pequeño de cada parte. |
| `src/contexto.jsx` | Los programas del bloque 6.1: la ventana, la curva en U, las fallas, los controles y la demostración. |
| `src/conocimiento.jsx` | Los programas del 6.2: las estrategias, la cita, el costo, los tipos de memoria, los dos hilos y las pruebas. |
| `ventana.html`, `controles.html`, `rag.html` y `memoria.html` | Cuatro programas en su propia página, para explorar en casa. |
| `compilar.sh` | El comando que compila todo. |

## Cómo se compila

Necesitas Node.js 18 o posterior. Desde la carpeta de la sesión:

```sh
sh programas/compilar.sh
```

- `npx` descarga esbuild 0.28.2 (licencia MIT) a su caché, fuera del repositorio.
- El resultado es un solo archivo IIFE, sin módulos ES: `assets/js/programas.js`. Chrome bloquea los módulos al abrir archivos locales.
- Los programas usan React 18.3.1 como variable global. Sus builds UMD están en `assets/vendor/react-18.3.1/`.
- La demostración cuenta tokens con gpt-tokenizer 4.1.2 y o200k_base, en `assets/vendor/gpt-tokenizer-4.1.2/`. Sus conteos coinciden con los de tiktoken.
- Los datos entran al archivo compilado desde `ejemplos/datos/*.json`. Si vuelves a correr los ejemplos, vuelve a compilar.

## Cómo funcionan en las diapositivas

- Cada programa se monta en un `<div data-programa="nombre">`.
- `principal.jsx` agrega a la diapositiva un fragmento invisible por cada paso. El docente solo presiona la flecha; al retroceder, el paso se deshace.
- La demostración tiene un cuadro de texto. Mientras escribes ahí, las flechas no cambian de diapositiva. El botón suelta el foco después de cada clic.
- Los colores son variables del tema. El programa cambia con el botón de tema.
- Con movimiento reducido, sin 3D (`?sin3d=1`) o al imprimir, el programa muestra su estado final completo y no agrega pasos.
- `programas.js` debe cargarse antes de `deck.js`, que inicia reveal.js.

## Cómo se prueban

Abre cada presentación en Chrome y recorre cada paso. Prueba también `?tema=claro` y `?sin3d=1&movimiento=reducido`, y cada página de esta carpeta.

La consola no debe mostrar errores. Los programas no piden ningún archivo de internet.
