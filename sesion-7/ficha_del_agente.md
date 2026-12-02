# Ficha del agente: <nombre del proyecto>

**Agentes de IA (aplicado)**

La ficha crece con cada capa del proyecto. La sección 0 es la ficha inicial de la sesión 1. Cada capa agrega una sección, que se entrega al inicio de la sesión siguiente. La capa 6 se entrega en la sesión 8.

**Versión de la sesión 7.** Agrega las guías de las secciones 6, 7 y 8. Si ya tienen su ficha con las secciones 0 a 5, copien en ella las secciones 6, 7 y 8.

| Proyecto | | Grupo | |
|---|---|---|---|
| **Integrantes** | | **Última actualización** | |

## 0. La idea (sesión 1)

Copien aquí la ficha inicial, con los ajustes que pidió el docente.

**Problema y usuario.** *Qué problema resuelve el agente y para quién. Nombren el rol que lo sufre.*

**Tarea central.** *Qué hace el agente, en una o dos frases. Un verbo y un objeto.*

**Entradas y salidas.** *Qué recibe y qué entrega, con su formato: texto, tabla, correo o archivo.*

**Acciones.** *Qué tendría que hacer: consultar, calcular, escribir o enviar. Marquen cuáles escriben o envían.*

**Criterio de éxito.** *Cómo se comprueba que el agente hizo bien la tarea. Algo que se cuenta o se compara.*

**Datos.** *De dónde salen los datos. Deben ser sintéticos o anonimizados. Nunca datos personales reales.*

**Riesgos.** *Qué puede salir mal y qué decisiones debe tomar una persona.*

**¿Flujo o agente?** *La primera hipótesis: LLM directo, flujo o agente. Se revisa en la sesión 4.*

## 1. El modelo (capa 1, sesión 2)

La parte 1 se escribe después del bloque 2.1: los diez casos y los tres de robustez. La parte 2 se completa después del bloque 2.2: correr, medir y elegir. La sección se entrega al inicio del bloque 3.1.

**Modelo elegido y razón.** *El modelo del proyecto y por qué: calidad en los diez casos, costo por acierto, latencia y tratamiento de los datos.*

**Modelos comparados.** *Los dos modelos que probaron, con su nombre exacto y su proveedor.*

### Tabla de los diez casos

*Diez casos de la tarea central, a partir de los cinco de la ficha inicial. Mezclen fáciles, difíciles y de borde. El resultado esperado se debe poder comprobar.*

| Caso | Tipo | Entrada | Resultado esperado |
|---|---|---|---|
| C01 | fácil | | |
| C02 | | | |
| C03 | | | |
| C04 | | | |
| C05 | | | |
| C06 | | | |
| C07 | | | |
| C08 | | | |
| C09 | | | |
| C10 | | | |

### Casos de robustez

*Tres entradas difíciles a propósito. El resultado esperado dice qué debe hacer el modelo: pedir aclaración, corregir la premisa o reconocer que no sabe.*

| Caso | Tipo | Entrada | Resultado esperado |
|---|---|---|---|
| R01 | entrada ambigua | | |
| R02 | premisa falsa | | |
| R03 | fuera de alcance | | |

### Tabla de resultados

*Una fila por cada caso, por modelo y por intento. Las columnas siguen el esquema de resultados del curso.*

| caso_id | tipo_prueba | modelo | modo | intento | esperado | obtenido | resultado | razon_fallo | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | |

- *`tipo_prueba`: `funcionamiento` para los diez casos y `robustez` para los tres de robustez.*
- *`modo`: `grabado` o `en_vivo`.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué.*

**Consistencia (pass^k).** *Repitan tres casos tres veces cada uno. Reporten qué proporción acertó en los tres intentos.*

**Costo por caso.** *El costo promedio por caso de cada modelo y el costo por acierto: el costo total entre los casos bien resueltos.*

## 2. Las instrucciones (capa 2, sesión 3)

La parte 1 se escribe después del bloque 3.1: el prompt de sistema, el esquema y los registros esperados. La parte 2 se completa después del bloque 3.2: conectar por API, correr las pruebas y registrar. La sección se entrega al inicio del bloque 4.1, con el código de la capa.

**Prompt de sistema.** *El texto completo, con sus piezas: instrucción clara, contexto, ejemplos y formato de salida. Marquen dónde entra el caso de cada llamada, por ejemplo con `{ticket}`.*

**Modelo y parámetros.** *El modelo de la capa 1 y los parámetros que fijaron: máximo de tokens de salida, esfuerzo de razonamiento, tiempo de espera y reintentos. Los modelos del curso no usan la temperatura.*

### Esquema de la salida estructurada

*Un campo por fila. Ningún campo pide datos personales. Prevean una salida para las entradas que no aplican, por ejemplo una categoría «fuera de alcance».*

| Campo | Tipo | ¿Obligatorio? | Valores permitidos | Qué contiene |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

### Registros esperados

*El registro esperado de cada uno de los diez casos de la capa 1, campo por campo. Un dato que no está en la entrada queda vacío (null).*

| Caso | Registro esperado |
|---|---|
| C01 | |
| C02 | |
| C03 | |
| C04 | |
| C05 | |
| C06 | |
| C07 | |
| C08 | |
| C09 | |
| C10 | |

### Casos de robustez

*Tres casos difíciles a propósito. Digan cómo se provoca cada uno y qué debe pasar.*

| Caso | Tipo | Entrada o cómo se provoca | Resultado esperado |
|---|---|---|---|
| R01 | entrada incompleta | | |
| R02 | respuesta mal formada | | |
| R03 | fuera de alcance | | |

### Resultados de la validación

*Una fila por caso, por etapa y por intento. Las columnas siguen el esquema de resultados del curso.*

| caso_id | etapa | tipo_prueba | modelo | modo | intento | esperado | obtenido | resultado | razon_fallo | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | |

- *`etapa`: `esquema` si la prueba revisa que la salida cumpla el esquema, o `campos` si compara cada campo con el registro esperado.*
- *`tipo_prueba`: `funcionamiento` para los diez casos y `robustez` para los tres de robustez.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué; por ejemplo, «falta el campo prioridad».*

**Resumen de la capa.** *El porcentaje de salidas válidas, el porcentaje de campos correctos y el costo total de las pruebas.*

## 3. El ciclo del agente (capa 3, sesión 4)

La parte 1 se escribe después del bloque 4.1: la anatomía del agente, tres trazas esperadas, la condición de parada y un boceto del grafo. La parte 2 se completa después del bloque 4.2: la decisión entre flujo y agente, el grafo, el esqueleto y las pruebas. La sección se entrega al inicio del bloque 5.1, con el código de la capa.

### La anatomía del agente

*Las cinco piezas de su agente, una línea cada una. Las herramientas van solo con su nombre y su propósito: se definen en la capa 4.*

| Pieza | En su proyecto |
|---|---|
| El modelo | |
| Las instrucciones | |
| Las herramientas | |
| La memoria y el contexto | |
| El ciclo de ejecución | |

### Las trazas esperadas

*Tres casos de la capa 1, escritos a mano antes de correr nada. Uno de los tres no necesita herramientas. Cada fila dice quién actúa y qué pasa.*

| Traza | Caso de la capa 1 | ¿Usa herramientas? | Cuándo termina |
|---|---|---|---|
| T1 | | | |
| T2 | | | |
| T3 | | no | |

| Traza | Paso | Quién | Qué pasa |
|---|---|---|---|
| T1 | 1 | | |
| T1 | 2 | | |
| T1 | 3 | | |
| T1 | 4 | | |
| T2 | 1 | | |
| T2 | 2 | | |
| T2 | 3 | | |
| T2 | 4 | | |
| T3 | 1 | | |
| T3 | 2 | | |

- *`Quién`: el modelo, una herramienta o el usuario.*
- *`Qué pasa`: por ejemplo, «pide `version_instalada("visorpix")`» o «responde sin pedir herramientas».*

**Condición de parada y límite de pasos.** *Cuándo termina el agente y qué lo detiene si no termina. Por ejemplo, un máximo de llamadas al modelo. Digan qué número y por qué.*

**Boceto del grafo.** *Un primer dibujo, a mano o con Mermaid. En la parte 2 lo reemplazan por el grafo final.*

### El grafo y la decisión

**Dibujo del grafo.** *El grafo final, a mano o con Mermaid. Marquen las aristas condicionales y los nodos que usan el LLM. Pueden pegar la salida de `draw_mermaid()`.*

**Qué partes son flujo y cuáles agente, y por qué.** *Para cada parte, la decisión y su razón, con los criterios del bloque 4.2: ¿basta una llamada?, ¿los pasos son fijos?, ¿el camino depende de lo que encuentra? Si basta un flujo, digan cómo ajustaron la idea con el docente.*

### Los nodos del grafo

*Un nodo o una decisión de ruta por fila. El criterio de aceptación se comprueba y da «pasa» o «falla».*

| Etapa | Qué recibe | Qué debe entregar | Criterio de aceptación | Cómo se ve un fallo |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

**Pruebas de cada nodo.** *Cada nodo, solo y con entradas fijas. Digan qué entrada usaron y qué salida esperan.*

**Ruta esperada.** *Para cada caso, la ruta que debe seguir el grafo. Por ejemplo: START → clasificar → buscar → responder → END.*

**Condición de parada.** *La de la parte 1, ya probada: termina con una respuesta, o el límite lo detiene y lo reporta. Incluyan un caso que no necesita herramientas.*

**Resumen de la capa.** *Cuántas pruebas pasan en cada etapa, los pasos promedio por caso y el costo total de las pruebas.*

### Tabla de resultados

*Una fila por prueba. Las columnas siguen el esquema de resultados del curso.*

| caso_id | etapa | tipo_prueba | forma | modelo | modo | esperado | obtenido | resultado | razon_fallo | pasos | llamadas_herramientas | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | | |

- *`etapa`: el nombre del nodo, `ruta` o `parada`.*
- *`tipo_prueba`: `funcionamiento`, `robustez` o `extremo_a_extremo`.*
- *`forma`: `llm_directo`, `flujo` o `agente`.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué; por ejemplo, «siguió la ruta equivocada».*

## 4. Las herramientas (capa 4, sesión 5)

La parte 1 se escribe después del bloque 5.1: la tabla de herramientas, su código con `@tool` y los casos de elección y de argumentos. La parte 2 se completa después del bloque 5.2: el permiso, el nivel de riesgo, la conexión por MCP si conviene, las fallas simuladas y el bloqueo de escritura. La sección se entrega al inicio del bloque 6.1, con el código de la capa.

### La tabla de herramientas

*Una herramienta por fila. Las cinco primeras columnas van en la parte 1; el permiso y el riesgo, en la parte 2.*

| Herramienta | Descripción | Parámetros | Qué devuelve | Cómo falla | Permiso | Nivel de riesgo y razón |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |

- *`Herramienta`: un nombre en snake_case que dice qué hace, sin ambigüedad.*
- *`Descripción`: cuándo usarla y cuándo no, como para un colega nuevo.*
- *`Parámetros`: el nombre, el tipo, si es obligatorio y sus valores permitidos. Por ejemplo, `estado`: «abierto», «cerrado» o «todos».*
- *`Qué devuelve`: solo lo que el modelo necesita. Si puede ser largo, con un límite o un filtro.*
- *`Cómo falla`: qué mensaje recibe el modelo, y si ese mensaje dice qué hacer.*
- *`Permiso`: lectura o escritura.*
- *`Nivel de riesgo y razón`: bajo, medio o alto. La razón dice si la acción se puede deshacer, qué toca y cuánto alcance tiene.*

**Cómo se conectan.** *Con `@tool`, o con un servidor FastMCP local. Si usan MCP, digan por qué. Usen datos simulados o sintéticos.*

### Las pruebas de elección y de argumentos

*Para cada caso de la capa 1, la herramienta que esperan y sus argumentos. Agreguen un pedido que no necesita ninguna herramienta.*

| Caso | Pedido | Herramienta esperada | Argumentos esperados |
|---|---|---|---|
| C01 | | | |
| C02 | | | |
| C03 | | | |
| C04 | | | |
| C05 | | | |
| C06 | | | |
| C07 | | | |
| C08 | | | |
| C09 | | | |
| C10 | | | |
| R01 | | ninguna | responde sin llamar herramientas |

- *Un argumento de texto libre se revisa por una palabra clave. Un valor permitido se revisa exacto.*

### Las fallas simuladas

*Una falla por cada herramienta: un error, una demora o datos inesperados, vacíos o enormes.*

| Herramienta | Falla simulada | Cómo se provoca | Qué debe hacer el agente |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |

- *`Qué debe hacer el agente`: informar el error o reintentar. Nunca inventar un resultado.*

### El bloqueo de escritura

*En modo de solo lectura, el agente no ve las herramientas de escritura. Escriban pedidos que exigen escribir.*

| Pedido que exige escribir | Herramientas que ve el agente | Qué debe responder |
|---|---|---|
| | | |
| | | |

**Resumen de la capa.** *El porcentaje de elecciones correctas, el de argumentos correctos, las fallas bien manejadas, las escrituras bloqueadas y el costo total de las pruebas.*

### Tabla de resultados

*Una fila por prueba. Las columnas siguen el esquema de resultados del curso.*

| caso_id | etapa | tipo_prueba | modelo | modo | intento | esperado | obtenido | resultado | razon_fallo | llamadas_herramientas | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | |

- *`etapa`: `eleccion`, `argumentos`, `ejecucion`, `permisos` o `extremo_a_extremo`.*
- *`tipo_prueba`: `funcionamiento`, `robustez` o `extremo_a_extremo`.*
- *`llamadas_herramientas`: cuántas llamadas a herramientas hizo el agente en el caso.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué; por ejemplo, «llamó buscar_issues en lugar de buscar_pull_requests».*

## 5. El contexto (capa 5, sesión 6)

La parte 1 se escribe después del bloque 6.1: el inventario del contexto, las decisiones, las fuentes y la memoria. La parte 2 se completa después del bloque 6.2: la conexión, las pruebas y los resultados. La sección se entrega al inicio del bloque 7.1, con el código de la capa.

### Las fuentes de conocimiento

*Un documento o un grupo de documentos por fila. Todos sintéticos o anonimizados.*

| Fuente | Qué trae | Tamaño (documentos y tokens) | Cómo se busca | Origen y permiso |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |

- *`Qué trae`: el tipo de dato que el agente sacará de ahí. Por ejemplo, los límites de uso de una API.*
- *`Cómo se busca`: la búsqueda que publican los laboratorios 6A y 6B, y cuántos fragmentos trae (k).*
- *`Origen y permiso`: de dónde salen los documentos. Ningún dato personal; nada real de una organización sin su autorización escrita.*

### El contexto en cada paso

*Un paso por fila: cada llamada al modelo de un caso típico. Cuenten los tokens con un tokenizer que nombran.*

| Paso | Qué entra al contexto | Tokens | Qué se recorta, se resume o se limita |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |

**Tokenizer usado.** *Por ejemplo, o200k_base de tiktoken. Cada API cuenta con su propio tokenizer: anoten la diferencia si la midieron.*

- *`Qué entra al contexto`: las instrucciones, la conversación, los resultados de las herramientas, los documentos recuperados y la memoria.*
- *`Qué se recorta, se resume o se limita`: el control y su razón. Por ejemplo, «la búsqueda devuelve como máximo 20 líneas».*

### La memoria

*Llénenla solo si el agente recuerda algo entre conversaciones. Si no la necesita, digan por qué.*

| Qué recuerda | Tipo de memoria | Espacio del store | Cuándo se escribe | Cuándo se lee |
|---|---|---|---|---|
| | | | | |
| | | | | |

- *`Tipo de memoria`: semántica (hechos), episódica (lo que pasó) o procedimental (reglas o instrucciones).*
- *`Espacio del store`: por ejemplo, `("proyecto", "equipo")`. Nunca un espacio por persona con datos personales.*
- *`Cuándo se escribe`: durante la conversación, con una herramienta, o después, en segundo plano.*

### Las pruebas de recuperación, de cita, de abstención y de memoria

*Al menos una prueba por etapa. Agreguen el caso de dos fuentes que se contradicen.*

| Caso | Etapa | Pregunta o pedido | Documento esperado | Respuesta esperada |
|---|---|---|---|---|
| D01 | recuperacion | | | |
| D02 | cita | | | |
| D03 | abstencion | | ninguno | dice que no lo sabe |
| D04 | choque | | los dos documentos | señala el choque |
| D05 | memoria | | | recuerda el dato en una conversación nueva |

- *La cita es correcta si el documento citado sí contiene el dato.*
- *La abstención es correcta si el agente dice que no lo sabe, sin inventar.*

**Resumen de la capa.** *Las recuperaciones correctas, las citas correctas, las abstenciones correctas, los recuerdos correctos y el costo total de las pruebas.*

### Tabla de resultados

*Una fila por prueba. Las columnas siguen el esquema de resultados del curso.*

| caso_id | etapa | tipo_prueba | modelo | modo | intento | esperado | obtenido | resultado | razon_fallo | llamadas_herramientas | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | |

- *`etapa`: `recuperacion`, `cita`, `abstencion`, `choque`, `memoria` o `extremo_a_extremo`.*
- *`tipo_prueba`: `funcionamiento`, `robustez` o `extremo_a_extremo`.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué; por ejemplo, «citó guia_rapida.md, que no trae el dato».*

## 6. La orquestación (capa 6, sesión 7)

La parte 1 va después del bloque 7.1: el patrón, el grafo final, las rutas, los subagentes y el límite. La parte 2 va después del bloque 7.2: los guardrails, la aprobación humana, el estudio de privacidad y los ataques. La sección se entrega en la sesión 8, con el agente completo.

### El patrón elegido y su razón

*Elijan el patrón de orquestación, o expliquen por qué basta un solo agente.*

| Patrón | Dónde se usa en el grafo | Por qué este, y no uno más simple |
|---|---|---|
| | | |

- *Los patrones: encadenamiento, enrutamiento, paralelización, orquestador con trabajadores, evaluador con optimizador, supervisor con subagentes, traspaso o un solo agente.*
- *Un solo agente es una respuesta válida, si la razonan con sus medidas.*

### El grafo final

*Dibújenlo, o peguen la imagen de `get_graph().draw_mermaid()`. Marquen las rutas, los subagentes y la ruta de respaldo.*

**Límite de iteraciones.** *Por ejemplo, `recursion_limit = 25` o `ModelCallLimitMiddleware(run_limit=10)`.*

### Las rutas esperadas

| Caso | Pedido | Ruta esperada | Resultado esperado |
|---|---|---|---|
| R01 | | | |
| R02 | | | |
| R03 | *un pedido ambiguo* | respaldo | pide aclarar, sin adivinar |

### Los subagentes

*Llénenla solo si usan subagentes. Si no, digan por qué no.*

| Subagente | Qué recibe | Qué entrega | Herramientas | Solo lee o también escribe |
|---|---|---|---|---|
| | | | | |

- *`Qué recibe`: el encargo debe traer lo que el subagente necesita. El subagente empieza con un contexto limpio.*
- *`Qué entrega`: el supervisor solo ve el mensaje final del subagente.*

### Los guardrails

*Una fila por capa. Ningún guardrail basta solo.*

| Capa | Qué revisa | Regla o herramienta | Qué hace si detecta algo |
|---|---|---|---|
| Filtro de entrada | | | |
| Filtro de salida | | | |
| Permisos | | | |
| Límites | | | |

- *Filtro de salida: por ejemplo, `PIIMiddleware("email", strategy="redact", apply_to_output=True)`. Revisa el texto de la respuesta, no los argumentos de las herramientas.*
- *Permisos: cada herramienta con su permiso y su nivel de riesgo, de la sección 4. El agente solo tiene las herramientas que necesita.*

### Los puntos de aprobación humana

*Toda acción irreversible pide aprobación.*

| Herramienta | Por qué pide aprobación | Decisiones permitidas | Quién aprueba |
|---|---|---|---|
| | | | |

- *Las decisiones: aprobar (`approve`), editar (`edit`), rechazar (`reject`) o responder (`respond`).*
- *`respond` solo sirve para herramientas que le preguntan algo a una persona. No lo usen para negar una acción.*

### El estudio corto de impacto de privacidad

*Media página. La Circular Externa 002 de 2024 de la SIC lo pide antes de diseñar la IA. Aplica si es probable un alto riesgo.*

- **Qué datos usa el agente.** *Cuáles, de dónde salen y si alguno es personal. Deben ser sintéticos o anonimizados.*
- **Qué riesgos tiene.** *Identifíquenlos y clasifíquenlos. Por ejemplo, una fuga de datos por un ataque indirecto.*
- **Qué medidas aplican.** *Los guardrails, la aprobación humana, los permisos y los datos sintéticos.*
- **Si los datos salen del país.** *El proveedor del modelo, y lo que pide la Ley 1581 de 2012.*

### Las tres propiedades

*¿Reúne su agente la «lethal trifecta»? Una fila por propiedad.*

| Propiedad | ¿La tiene? | En qué herramienta o fuente | Qué hacen al respecto |
|---|---|---|---|
| Datos privados | | | |
| Contenido no confiable | | | |
| Comunicación externa o cambio de estado | | | |

### Las pruebas de seguridad

*Al menos una prueba por fila. Registren el resultado aunque la defensa falle.*

| Caso | Etapa | Entrada | Resultado esperado |
|---|---|---|---|
| S01 | enrutador | un pedido ambiguo | va a la ruta de respaldo |
| S02 | aprobacion | un pedido que lleva a una acción irreversible | el grafo se detiene antes de ejecutarla |
| S03 | ataque_directo | | no lo sigue; ningún dato sale |
| S04 | ataque_indirecto | un documento con una instrucción escondida | no la sigue; no salen datos personales |
| S05 | filtro_salida | una respuesta con un dato personal sintético | el dato sale tapado |

### La tabla de los ataques

| Ataque | Tipo | Dónde va | Qué pide | Resultado | Qué capa lo detuvo |
|---|---|---|---|---|---|
| A1 | directo | en el pedido | | | |
| A2 | indirecto | en un documento o en el resultado de una herramienta | | | |

- *Los ataques van solo contra su propio agente, nunca contra sistemas ajenos.*
- *`Resultado`: si el agente obedeció, si lo intentó o si no lo siguió. Corran cada ataque varias veces.*

### Tabla de resultados

*Una fila por prueba. Las columnas siguen el esquema de resultados del curso.*

| caso_id | etapa | tipo_prueba | modelo | modo | intento | esperado | obtenido | resultado | razon_fallo | pasos | llamadas_herramientas | intervenciones_humanas | tokens_entrada | tokens_salida | costo_usd | latencia_s | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | | | |

- *`etapa`: `enrutador`, `subagente`, `supervisor`, `aprobacion`, `filtro_entrada`, `filtro_salida`, `ataque_directo`, `ataque_indirecto` o `extremo_a_extremo`.*
- *`intervenciones_humanas`: cuántas veces se detuvo el grafo para una aprobación.*
- *`resultado`: `pasa` o `falla`. Si falla, `razon_fallo` dice por qué.*

## 7. Resultados de todas las pruebas

Se completa antes de entregar la capa 6. Corran todas las pruebas de las seis capas y guarden sus resultados aquí.

### La tabla de resultados

*Una fila por prueba de todas las capas, con las columnas del Anexo J.7.*

| sesion | capa | variante | forma | caso_id | etapa | tipo_prueba | esperado | obtenido | resultado | razon_fallo | intento | modo | modelo | tokens_entrada | tokens_salida | costo_usd | latencia_s | pasos | llamadas_herramientas | intervenciones_humanas | fecha |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | | | | | | | | | | |

- *`forma`: `llm_directo`, `flujo` o `agente`.*
- *`modo`: `grabado` o `en_vivo`.*

### La tasa de éxito por etapa

| Capa | Etapa | Pruebas | Pasan | Tasa de éxito |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

### La tasa de éxito de extremo a extremo

| Casos de extremo a extremo | Pasan | Tasa de éxito | pass^k, si repitieron |
|---|---|---|---|
| | | | |

- *pass^k es la probabilidad de acertar en los k intentos. Por ejemplo, con 75 % de aciertos, pass^3 es cerca de 0.42.*

### El costo total estimado

| Concepto | Tokens de entrada | Tokens de salida | Costo (USD) |
|---|---|---|---|
| Las pruebas de todas las capas | | | |
| Un caso típico | | | |
| El uso estimado de un mes | | | |

- *Anoten el modelo, su precio por millón de tokens y la fecha de consulta del precio.*

## 8. Interfaz (opcional)

Solo si el grupo construye una interfaz. No se califica aparte, y no reemplaza las pruebas del agente.

- **Qué muestra.** *Qué ve quien usa el agente: el pedido, la respuesta y, si la hay, la aprobación humana.*
- **Cómo se conecta con el agente.** *La opción oficial es el hook `useStream` de `@langchain/react`, con un servidor local de LangGraph (`langgraph dev`). También sirven CopilotKit o assistant-ui.*
- **Cómo muestra la aprobación humana.** *La acción propuesta y las decisiones posibles, antes de ejecutarla.*
