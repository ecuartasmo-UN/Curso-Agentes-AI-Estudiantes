# Ejemplos: de dónde salen los datos de la sesión 5

Cinco archivos de Python producen los datos de las diapositivas. Los scripts escriben JSON en `datos/`, y los programas leen esos JSON al compilarse.

| Archivo | Qué hace | Salida |
|---|---|---|
| `herramientas_s5.py` | El asistente de desarrollo de FotoNube: las herramientas con descripción vaga y clara, su esquema, sus tokens, un catálogo de 20 herramientas y las tres fallas. Con `--en-vivo`, las llamadas reales | `datos/herramientas_s5.json` y `datos/llamadas_reales_s5.json` |
| `servidor_tickets.py` | El servidor FastMCP de la mesa de ayuda de FotoNube, con tres herramientas y sus anotaciones | lo usan los otros scripts |
| `proxy_registro.py` | Un intermediario local: lanza el servidor por stdio y anota cada mensaje JSON-RPC | lo usa `mcp_s5.py` |
| `mcp_s5.py` | El cliente `MCPAdapter`, los mensajes reales, el agente por MCP, el modo de solo lectura y la llamada que propone el modelo | `datos/mcp_s5.json` |
| `figuras_s5.py` | Corre el código de las figuras de las diapositivas y comprueba que funciona | solo imprime |

FotoNube es una app de fotos ficticia del curso. Su repositorio, sus issues, sus pull requests y sus tickets son ficticios. No hay datos personales.

## Cómo correrlos

Usa Python 3.11 o posterior, en un entorno virtual, con las versiones del curso y el extra de MCP:

```sh
pip install "langchain[mcp]==1.5.0" langchain-core==1.8.0 langgraph==1.2.22 langchain-anthropic==1.7.10 tiktoken==0.14.0 python-dotenv
python herramientas_s5.py            # sin clave: esquemas, tokens y fallas con un modelo simulado
python herramientas_s5.py --en-vivo  # además, las llamadas reales con Claude Haiku 5.5
python mcp_s5.py                     # modelo simulado
python mcp_s5.py --en-vivo           # Claude Haiku 5.5
python figuras_s5.py --en-vivo       # comprueba el código de las diapositivas
```

- El extra `langchain[mcp]` instaló fastmcp 4.2.6 y mcp 2.3.0 el 29 de noviembre de 2026.
- Con `--en-vivo`, los scripts cargan la clave del archivo `.env` del curso con `python-dotenv`. Nunca la imprimen.
- Nada usa la red, salvo las llamadas al modelo: el servidor MCP corre en el mismo proceso o por stdio, un canal local.
- Después de correrlos, vuelve a compilar los programas: `sh programas/compilar.sh`.

## Qué es real, qué es simulado y qué es ilustrativo

- **Real:** las llamadas de Claude Haiku 5.5, del 29 de noviembre de 2026. Cada una guarda su modelo, su fecha, sus tokens, su costo y su latencia.
- **Real:** los esquemas que genera `@tool` con langchain 1.5.0 y los mensajes de error de `ToolErrorMiddleware`. También los mensajes JSON-RPC entre `MCPAdapter` y el servidor FastMCP.
- **Real:** los tokens. Con tiktoken 0.14.0 y o200k_base, y con el conteo de tokens de Anthropic, que no cobra. Cada API cuenta con su propio tokenizer.
- **Simulado:** sin `--en-vivo`, las respuestas del modelo salen de un modelo simulado de LangChain. Las diapositivas usan las reales.
- **Ilustrativo:** el catálogo de 20 herramientas. Son herramientas que podría tener un asistente de desarrollo; solo se usan sus definiciones.

## Qué números salieron (29 de noviembre de 2026)

**Las dos herramientas parecidas.** El pedido es «¿Qué cambios ya fusionados tocaron el visor de fotos?», cinco veces con cada variante.

| Variante | Llamadas del modelo en los cinco intentos | Tokens de entrada |
|---|---|---|
| Vaga: «Busca en el repositorio.», con `q: str` y `estado: str` | `buscar_pull_requests` con `estado="merged"`, en 2 o 3 llamadas cada vez | 566 |
| Clara: dice cuándo usar cada una, con `consulta` y `estado: Literal[...]` | una sola llamada, `buscar_pull_requests(consulta="visor de fotos", estado="fusionado")` | 788 |

- Con un pedido ambiguo, «¿Ya se corrigió el cierre de la app al subir fotos desde la galería?», Haiku llamó las dos herramientas en paralelo con las dos variantes. Con la clara, pidió `estado="fusionado"` en dos de los tres intentos.
- Probamos la herramienta vaga con un error que dice qué valores acepta `estado`. El modelo corrigió `"merged"` por `"fusionado"` en la llamada siguiente.

**Los tokens de las definiciones.**

| Herramientas | o200k_base, solo las definiciones | Anthropic, con el sistema de herramientas | USD por mil llamadas, con Anthropic |
|---|---|---|---|
| 2 | 222 | 695 | 0.07 |
| 5 | 388 | 1 026 | 0.10 |
| 20 | 1 303 | 2 784 | 0.28 |

- Por usar herramientas, la API de Claude suma 286 tokens de sistema con `tool_choice` auto o none. Con any, suma 406. Con una herramienta forzada por su nombre, el conteo dio 414.
- La herramienta `buscar_pull_requests` cuesta 109 tokens con o200k_base y 201 con el conteo de Anthropic.
- Las mismas definiciones cuestan cerca del doble con el tokenizer de Claude Haiku 5.5.
- Precio de Claude Haiku 5.5: USD 0.10 por millón de tokens de entrada y 0.50 de salida, hasta 100 000 tokens de entrada.

**La traza de una llamada.** Dos llamadas al modelo: 788 tokens de entrada y 85 de salida, y luego 951 y 112. El modelo terminó con `stop_reason` «tool_use» y luego «end_turn».

**Otras llamadas reales.** «Busca todo lo que haya sobre el modo oscuro.» pidió dos herramientas a la vez; con `parallel_tool_calls=False`, una sola. «¿Qué es un pull request?» respondió sin herramientas. `tool_choice` any y una herramienta forzada obligaron a llamar. `strict=True` funcionó con Haiku 5.5.

**Las tres fallas, con el modelo real.** El error se informó. La demora se reintentó una vez y luego se informó. El resultado enorme se recortó a 5 de 1 240, y el modelo pidió un filtro.

**MCP.** Ocho mensajes JSON-RPC: `server/discover`, `tools/list` y dos `tools/call`, cada uno con su respuesta. No hay `initialize`: la versión 2026-07-28 lo quitó. En modo de solo lectura, el agente buscó el ticket y explicó que no puede comentar.

**Costo.** `herramientas_s5.py --en-vivo` costó USD 0.0048 y `mcp_s5.py --en-vivo`, USD 0.0010. Con las exploraciones previas y las pruebas, el día costó cerca de USD 0.03.

## Un hallazgo para los laboratorios

Python 3.13 quita la sangría de los docstrings al compilar; Python 3.11 y 3.12 la conservan. Con un docstring de varias líneas, `@tool` genera otra descripción: 111 tokens en lugar de 109. `figuras_s5.py` lo detecta. Si un laboratorio graba respuestas con una huella que incluye el esquema, conviene limpiar la sangría.
