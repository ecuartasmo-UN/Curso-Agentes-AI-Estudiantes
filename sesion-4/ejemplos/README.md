# Ejemplos: de dónde salen los datos de la sesión 4

Tres scripts de Python producen los datos de las diapositivas. Cada uno escribe un JSON en `datos/`, y los programas leen esos JSON al compilarse.

| Script | Qué hace | Archivo |
|---|---|---|
| `agente_s4.py` | Corre el asistente de dependencias de FotoNube con `create_agent`: sus cuatro trazas, el grafo con `draw_mermaid()`, los pasos de `stream_mode="updates"` y los estados de `get_state_history` | `datos/agente_s4.json` |
| `triaje_s4.py` | El triaje de un reporte de FotoNube: el grafo de 12 líneas de «Leer un grafo corto», la prueba de un nodo y la misma tarea en tres formas | `datos/triaje_s4.json` |
| `cuentas_s4.py` | Dos cuentas sin modelo: la curva de p elevado a n y el costo de un bucle, de 1 a 20 vueltas y a la escala del límite de `create_agent` | `datos/cuentas_s4.json` |

FotoNube es una app de fotos ficticia del curso. Sus paquetes, sus reportes, sus problemas conocidos y sus equipos son ficticios. No hay datos personales.

## Cómo correrlos

Usa Python 3.11 o posterior, en un entorno virtual, con las versiones del curso:

```sh
pip install langchain==1.5.0 langchain-core==1.8.0 langgraph==1.2.22 langchain-anthropic==1.7.10 tiktoken==0.14.0 python-dotenv
python agente_s4.py            # con modelo simulado, sin clave
python agente_s4.py --en-vivo  # las dos primeras trazas con Claude Haiku 5.5 y la clave del curso
python triaje_s4.py
python cuentas_s4.py           # después de agente_s4.py
```

- Sin `--en-vivo`, ningún script usa una clave. Las respuestas del modelo salen de un modelo simulado de LangChain: una subclase de `GenericFakeChatModel` cuyo `bind_tools` devuelve el mismo modelo.
- Con `--en-vivo`, `agente_s4.py` carga la clave del archivo `.env` del curso con `python-dotenv`. Las dos trazas cuestan menos de USD 0.001.
- Después de correrlos, vuelve a compilar los programas: `sh programas/compilar.sh`.

## Qué es real y qué es simulado

- **Real:** los pasos, las rutas y los grafos, que produce LangGraph al correr. También los mensajes de error de `GraphRecursionError`, `ModelCallLimitMiddleware` y `ToolErrorMiddleware`.
- **Real:** los conteos de tokens, con tiktoken 0.14.0 y o200k_base. Cada API cuenta con su propio tokenizer: los conteos sirven para comparar, no para facturar.
- **Simulado:** el texto y las llamadas a herramientas que devuelve el modelo. Son las respuestas que daría un modelo razonable, escritas a mano en `GUIONES` y en `triaje_s4.py`.
- **Cuenta:** el costo, con los precios de Claude Haiku 5.5 del Anexo G.1.

La clave del curso devolvió 401 al construir la sesión, el 29 de noviembre de 2026. Por eso todas las trazas salen de un modelo simulado. El JSON guarda `"modo": "simulado"` en cada traza; si corres `--en-vivo`, guarda `"en_vivo"` y las diapositivas cambian su marca.

## Qué números salieron (29 de noviembre de 2026)

**El agente del bloque 4.1.** Instrucciones de 38 tokens y descripción de las dos herramientas de 110 tokens: 148 tokens fijos por llamada.

| Traza | Pregunta | Pasos | Llamadas al modelo | Llamadas a herramientas | Tokens de entrada y de salida | Costo |
|---|---|---|---|---|---|---|
| Con dos herramientas | ¿Está al día visorpix? | 5 | 3 | 2 | 548 y 67 | USD 0.000088 |
| Sin herramientas | ¿Qué es una dependencia? | 1 | 1 | 0 | 153 y 29 | USD 0.000030 |
| Una herramienta falla | ¿Cuál es la última versión de visorpix? | 3 | 2 | 1 | 348 y 44 | USD 0.000057 |
| Un bucle, con `run_limit=3` | ¿Está al día fotolab? | 6 | 3 | 3 | 546 y 54 | USD 0.000082 |

- Los tokens de entrada de la traza con dos herramientas crecen en cada llamada: 156, 183 y 209.
- `stream_mode="updates"` entrega cinco pasos: `model`, `tools`, `model`, `tools` y `model`. `get_state_history` guarda 7 estados.
- Sin un límite propio, el bucle se detiene a los 9 999 pasos con `GraphRecursionError`.

**La tarea del bloque 4.2: el triaje de R-01.**

| Forma | Nodos recorridos | Pasos | Llamadas al modelo | Tokens de entrada y de salida | Costo |
|---|---|---|---|---|---|
| LLM directo | una llamada | 1 | 1 | 199 y 73 | USD 0.000056 |
| Flujo | clasificar, buscar y responder | 3 | 2 | 199 y 48 | USD 0.000044 |
| Agente | model, tools, model, tools y model | 5 | 3 | 825 y 124 | USD 0.000144 |

El agente cuesta unas 3.3 veces lo que cuesta el flujo. El LLM directo cuesta más que el flujo porque su prompt lleva los problemas conocidos y la tabla de equipos.

**Las cuentas.**
- p elevado a n, a los 10 y a los 20 pasos: 0.90 y 0.82 con p = 0.99; 0.60 y 0.36 con p = 0.95; 0.35 y 0.12 con p = 0.90; 0.11 y 0.01 con p = 0.80.
- El bucle: la primera llamada lleva 155 tokens, y cada vuelta suma 27. Cuesta USD 0.000024 a 1 vuelta, USD 0.00015 a 5 y USD 0.001 a 20.
- A la escala del límite de `create_agent`: unas 4 999 vueltas, una última llamada de 135 101 tokens y unos USD 95. Desde la vuelta 3 699, cada llamada pasa de 100 000 tokens y paga la tarifa de contexto largo.
- Supuestos: cada vuelta suma los mismos tokens; la salida es de 18 tokens por llamada. La API de Claude suma además unos 286 tokens de sistema por usar herramientas, que estas cuentas no incluyen.
