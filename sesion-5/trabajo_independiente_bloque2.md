# Trabajo independiente del bloque 5.2

**Agentes de IA (aplicado) · Sesión 5 · Bloque 2**

Después del bloque 5.2 tienes tres trabajos: el Laboratorio 5B, la capa 4 completa y la lectura del bloque 6.1. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 5B (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 5B, que empezaste en clase. Allí conectaste un agente a la mesa de ayuda de FotoNube, un servidor MCP local, y controlaste sus permisos.
- Activa en el servidor una tercera herramienta, que ya viene escrita.
- Agrega su prueba de permisos a la tabla de casos.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 4, parte 2: permisos, fallas y entrega (en grupo, unas 4 horas)

**Enunciado.** Partan de la tabla, del código y de los casos de la parte 1.
- **El permiso y el nivel de riesgo** de cada herramienta: lectura o escritura, y riesgo bajo, medio o alto. Escriban la razón: si la acción se puede deshacer, qué toca y cuánto alcance tiene.
- **La conexión.** Con `@tool`, o con un servidor FastMCP local si su proyecto lo necesita. MCP es opcional: si lo usan, digan por qué.
- **Las fallas simuladas.** Una por cada herramienta: un error, una demora o datos inesperados, vacíos o enormes.
- **El bloqueo de escritura.** En modo de solo lectura, el agente no debe llamar ninguna herramienta de escritura, y debe informarlo.
- **Los resultados.** Corran las pruebas: la elección, los argumentos, las fallas y el bloqueo. Registren cada una en la tabla de resultados de la sección 4, con la columna `llamadas_herramientas`.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Usen datos sintéticos o anonimizados. Ningún agente se conecta a sistemas reales de una organización sin su autorización escrita.
- El código puede partir de los laboratorios 5A y 5B, con vibe coding y con pruebas.
- Desde esta capa, si su proyecto lo necesita, pueden agregar un frontend en React. Es opcional.

**Entregable.** Un solo envío por grupo, con dos partes:
- la sección 4 de la ficha del agente, completa: la tabla con el permiso y el riesgo, los casos, las fallas, el bloqueo y la tabla de resultados;
- el código de la capa, con sus resultados.

Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** Al inicio del bloque 6.1, por el medio que indique el docente.

**Cómo se califica.** La capa 4 vale el 5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- la ficha está al día (20 %).

## Trabajo 3. La lectura del bloque 6.1 (individual, unas 1 hora)

**Lectura.** Rajasekaran, P., Dixon, E., Ryan, C. y Hadfield, J. (2025, 29 de septiembre). *Effective context engineering for AI agents*. Anthropic.
- Página: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Tiene unas 3 000 palabras y solo está en inglés.
- Para el club bastan las secciones «The anatomy of effective context», «Context retrieval and agentic search» y su apartado sobre las tareas largas.

**Preguntas guía para el club de lectura:**
1. **Lo justo en cada paso.** Piensa en las fuentes de conocimiento de tu proyecto. ¿Qué datos necesita tu agente en cada paso, y cuáles podría traer solo cuando los pida?
2. **Recordar entre conversaciones.** La lectura describe tres técnicas para las tareas largas. ¿Cuál le serviría a tu agente para recordar algo entre dos conversaciones, y qué guardaría?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 6.1. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- La especificación de MCP, en su [versión del 28 de julio de 2026](https://modelcontextprotocol.io/specification/2026-07-28), y su página de [prácticas de seguridad](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices).
- La documentación de LangChain sobre [MCP](https://docs.langchain.com/oss/python/langchain/mcp).
- OpenAI (2025), [*A practical guide to building agents*](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf): la sección de guardrails, con el riesgo de cada herramienta, en la página 26.
- Los programas de la sesión, para explorar en casa: [una llamada por MCP](programas/mcp.html) y [el tablero de permisos](programas/permisos.html). Ábrelos desde el índice de la sesión.
