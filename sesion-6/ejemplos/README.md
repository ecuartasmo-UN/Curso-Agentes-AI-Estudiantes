# Ejemplos: de dónde salen los datos de la sesión 6

Cuatro archivos de Python producen los datos de las diapositivas. Los scripts escriben JSON en `datos/`, y los programas leen esos JSON al compilarse.

| Archivo | Qué hace | Salida |
|---|---|---|
| `datos_fotonube_s6.py` | Los datos ficticios: la conversación de soporte, los registros, la documentación de la API y la memoria | lo usan los otros scripts |
| `contexto_s6.py` | El bloque 6.1: los tokens de cada paso por capa, con cada control, y lo que ve un middleware `before_model`. Con `--en-vivo`, las notas de cierre reales | `datos/contexto_s6.json` y `datos/contexto_reales_s6.json` |
| `conocimiento_s6.py` | El bloque 6.2: los fragmentos, la búsqueda BM25 y la cuenta de costo. Con `--en-vivo`, las respuestas con cita y la memoria entre conversaciones | `datos/conocimiento_s6.json` y `datos/conocimiento_reales_s6.json` |
| `figuras_s6.py` | Corre el código de las figuras de las diapositivas, con un modelo simulado | solo imprime |

FotoNube es una app de fotos ficticia del curso. Su mesa de soporte, sus tickets, sus registros y su documentación son ficticios. No hay datos personales.

## Cómo correrlos

Usa Python 3.11 o posterior, en un entorno virtual, con las versiones del curso:

```sh
pip install langchain==1.5.0 langchain-core==1.8.0 langgraph==1.2.22 langchain-anthropic==1.7.10 tiktoken==0.14.0 python-dotenv
python contexto_s6.py                 # sin clave: tokens, costos y controles
python contexto_s6.py --en-vivo       # además, los resúmenes y las notas de cierre reales
python conocimiento_s6.py             # sin clave: fragmentos, búsquedas y costos
python conocimiento_s6.py --en-vivo   # además, las respuestas con cita y la memoria
python figuras_s6.py                  # comprueba el código de las diapositivas
```

- Con `--en-vivo`, los scripts cargan la clave del archivo `.env` del curso con `python-dotenv`. Nunca la imprimen.
- `figuras_s6.py` corrió el 2 de diciembre de 2026 en Python 3.13.12 y 3.11.13.
- Después de correrlos, vuelve a compilar los programas: `sh programas/compilar.sh`.

## Qué es real, qué sale de un modelo simulado y qué es ilustrativo

- **Real:** las llamadas de Claude Haiku 5.5 del 2 de diciembre de 2026. Usaron el razonamiento desactivado, `max_tokens=512`, `timeout=60` y `max_retries=2`. Cada una guarda su modelo, su fecha, sus tokens y su costo. Costaron USD 0.241 en total.
- **Real:** los tokens. Con tiktoken 0.14.0 y o200k_base, y con el conteo de tokens de Anthropic, que no cobra. Cada API cuenta con su propio tokenizer.
- **Real:** la búsqueda. BM25 (Robertson y Zaragoza, 2009), escrita en Python, con k1 = 1.5 y b = 0.75. Corre sin clave y sin embeddings.
- **Calculado:** los tokens de cada paso con cada control. Son conteos reales de lo que entraría en cada paso, con la regla de cada control. Las cuentas de costo usan los precios del Anexo G.1, con la tarifa larga de Claude Haiku 5.5.
- **Simulado:** `figuras_s6.py` y el middleware `before_model` usan un modelo simulado de LangChain. No gastan tokens.

## Qué números salieron (2 de diciembre de 2026)

**La conversación de soporte (bloque 6.1).** 29 mensajes, 5 búsquedas en los registros y 17 llamadas al modelo.

| Capa del último paso | Tokens (o200k_base) |
|---|---|
| Instrucciones | 54 |
| Memoria | 30 |
| Conversación | 714 |
| Resultados de la herramienta | 116 720 (el 99.3 %) |
| Total | 117 518 |

La búsqueda amplia trae 3 000 líneas y 97 251 tokens.

**La nota de cierre con cada control.** La nota debe traer el ticket T-4127, la versión 4.2.1 y el error E-2041.

| Control | Tokens de la última llamada, según Claude | Costo | Conserva los datos clave |
|---|---|---|---|
| Sin control | 167 578 | USD 0.0840 | los tres |
| Recortar: los últimos 8 mensajes | 137 947 | USD 0.0697 | solo E-2041; usó la versión 4.2 de la memoria |
| Resumir con los valores por defecto | 749 | USD 0.0001 | ninguno: no hubo resumen |
| Resumir leyendo toda la conversación | 1 034, y el resumen leyó 167 140 | USD 0.0845 | los tres |
| Limitar: 20 líneas por búsqueda y borrar los resultados viejos | 7 325 | USD 0.0008 | los tres |

- Claude contó 1.43 veces más tokens que o200k_base en la llamada sin control. El conteo de Anthropic, que no cobra, dio 167 567.
- Por defecto, `SummarizationMiddleware` solo le pasa al modelo los últimos 4 000 tokens de lo que resume (`trim_tokens_to_summarize=4000`). Esa cola era parte del registro enorme, sin un mensaje del usuario. El middleware no llamó al modelo y dejó el texto «Previous conversation was too long to summarize.».
- Al recortar, el modelo dijo que no tenía el número del ticket y no lo inventó.

**La documentación de la API (bloque 6.2).** 9 documentos, 673 tokens y 28 fragmentos, uno por párrafo.

| Pregunta | Documento esperado | Lo que hizo el agente |
|---|---|---|
| ¿Cuántas fotos por minuto puede subir una app con la API de FotoNube? | limites.md | 60 fotos por minuto, citó limites.md |
| ¿Qué significa el error E-2041? | errores.md | conflicto de versión del álbum, citó errores.md y sincronizacion.md |
| ¿Cuánto puede pesar como máximo una foto? | subir_fotos.md | 25 MB, citó subir_fotos.md |
| ¿La API de FotoNube permite editar videos? | ninguno | dijo que no lo sabe |
| ¿Cuánto dura un token de acceso de la API? | autenticacion.md, que choca con guia_rapida.md | señaló el choque: 60 minutos frente a 24 horas |

- El agente escribió su propia consulta en cada búsqueda. `conocimiento_s6.json` guarda la búsqueda BM25 con esa misma consulta.
- Con k = 1, la pregunta del token solo trae autenticacion.md y no ve el choque. Con k = 3 trae también guia_rapida.md.
- **La memoria.** En la conversación 1, el agente guardó la versión 4.2 en el espacio `("fotonube", "equipo_soporte")`. En la conversación 2, con otro `thread_id`, leyó la memoria, buscó en versiones.md y respondió con la versión 4.2.
- **La cuenta de costo.** Pasar los 9 documentos cuesta 759 tokens por llamada, frente a 173 de tres fragmentos. Con 3 000 documentos del mismo tamaño, serían 224 419 tokens y la tarifa larga. Claude contó 1 288 frente a 335 en el ejemplo real.
