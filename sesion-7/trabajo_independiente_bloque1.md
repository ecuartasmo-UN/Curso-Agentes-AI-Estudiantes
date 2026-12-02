# Trabajo independiente del bloque 7.1

**Agentes de IA (aplicado) · Sesión 7 · Bloque 1**

Después del bloque 7.1 tienes tres trabajos: el Laboratorio 7A, la capa 6 (parte 1) y una lectura. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 7A (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 7A, que empezaste en clase. Allí construiste un enrutador, una cadena y un supervisor con un subagente, y provocaste sus fallos.
- Analiza la tabla común del curso: las mediciones de «¿LLM, flujo o agente?» de las sesiones 4 a 7.
- Escribe qué forma conviene para cada tipo de pedido, con sus medidas: aciertos, costo y pasos.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** Los laboratorios de la semana 4 se entregan en la fase de cierre, en la fecha que fije el docente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 6, parte 1: el patrón y el grafo final (en grupo, unas 4 horas)

**Enunciado.** Partan del agente que ya tienen: las capas 1 a 5.
- **El patrón.** Elijan el patrón de orquestación de su agente, o expliquen por qué basta un solo agente. Escriban la razón.
- **El grafo final.** Dibújenlo, con sus rutas y sus subagentes.
- **Las rutas esperadas.** Escriban la ruta esperada de sus casos. Incluyan un pedido ambiguo que vaya a la ruta de respaldo.
- **Los subagentes.** Si los hay, escriban qué recibe y qué entrega cada uno. El encargo lleva lo que el subagente necesita.
- **El límite.** Fijen un límite de iteraciones, para cortar los bucles.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Ningún agente se conecta a sistemas reales de una organización sin su autorización escrita.

**Entregable.** Todo va en la sección 6 de la ficha del agente. Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** Llévenlo al bloque 7.2. No se califica por separado: la capa 6 completa se entrega en la sesión 8.

## Trabajo 3. La lectura del bloque 7.2 (individual, unas 1 hora)

**Lectura.** Willison, S. (2025, 16 de junio). *The lethal trifecta for AI agents: private data, untrusted content, and external communication*.
- Página: https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
- Tiene unas 1 300 palabras y solo está en inglés.
- Para el club basta el texto completo: es corto.

**Preguntas guía para el club de lectura:**
1. **Tus herramientas, una por una.** Marca cada herramienta de tu agente: ¿le da datos privados, contenido no confiable o comunicación externa? ¿En qué paso se juntan las tres?
2. **La propiedad que quitas.** Si tu agente reúne las tres, ¿cuál quitarías o separarías? ¿Qué tarea perdería tu usuario por eso?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 7.2. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- Anthropic (2025), [*How we built our multi-agent research system*](https://www.anthropic.com/research/multi-agent-research-system), el sistema de investigación con varios agentes.
- Cognition (2025), [*Don't Build Multi-Agents*](https://cognition.com/blog/dont-build-multi-agents), y su actualización de 2026, [*Multi-Agents: What's Actually Working*](https://cognition.com/blog/multi-agents-working).
- La documentación de LangChain sobre [varios agentes](https://docs.langchain.com/oss/python/langchain/multi-agent) y sobre los [subagentes](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents).
- Los programas de la sesión, para explorar en casa: [cinco patrones](programas/patrones.html) y [supervisor y subagentes](programas/supervisor.html). Ábrelos desde el índice de la sesión.
