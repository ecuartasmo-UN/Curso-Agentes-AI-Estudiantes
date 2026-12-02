# Trabajo independiente del bloque 6.1

**Agentes de IA (aplicado) · Sesión 6 · Bloque 1**

Después del bloque 6.1 tienes tres trabajos: el Laboratorio 6A, la capa 5, parte 1, y una lectura. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 6A (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 6A, que empezaste en clase. Allí viste qué contexto recibe el modelo en cada paso, y lo controlaste con recortes, resúmenes y límites.
- Elige la configuración con mejor costo por acierto.
- Justifícala con las medidas del laboratorio: los tokens por paso, el costo y los aciertos, con compactación y sin ella.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 5, parte 1: el inventario del contexto (en grupo, unas 4 horas)

**Enunciado.** Partan del agente que ya tienen: las capas 1 a 4.
- **El inventario del contexto.** Para cada paso del agente, anoten qué entra al contexto y cuántos tokens pesa. Nombren el tokenizer que usaron, por ejemplo o200k_base de tiktoken.
- **Las decisiones.** Qué se recorta, qué se resume y qué resultados de herramientas se limitan. Escriban la razón de cada decisión.
- **Las fuentes de conocimiento.** Los documentos que necesita el agente. Deben ser sintéticos o anonimizados.
- **La memoria.** Decidan si el agente necesita recordar algo entre conversaciones, y qué guardaría. Nunca datos personales (Anexo C.7).

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Ningún agente se conecta a sistemas reales de una organización sin su autorización escrita.

**Entregable.** Todo va en la sección 5 de la ficha del agente. Incluye la tabla del contexto por paso. Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** Llévenlo al bloque 6.2. No se califica por separado: la capa 5 completa se entrega al inicio del bloque 7.1.

## Trabajo 3. La lectura del bloque 6.2 (individual, unas 1 hora)

**Lectura.** LangChain (2025, 2 de julio). *Context Engineering*.
- Página: https://www.langchain.com/blog/context-engineering-for-agents
- Tiene unas 2 600 palabras y solo está en inglés. La firma el equipo de LangChain; adapta un post de Lance Martin.
- Para el club bastan sus cuatro secciones centrales: «Write Context», «Select Context», «Compressing Context» e «Isolating Context».

**Preguntas guía para el club de lectura:**
1. **Una estrategia para el paso más pesado.** Elige el paso de tu agente que más tokens lleva. ¿Cuál de las cuatro estrategias de la lectura usarías ahí, y qué dejaría de entrar al contexto?
2. **Lo que tu agente escribe.** La lectura separa las notas de una sesión de las memorias entre sesiones. ¿Qué escribiría tu agente en cada una, y qué prueba mostraría que las usa bien?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 6.2. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- El curso corto [*Long-Term Agentic Memory with LangGraph*](https://www.deeplearning.ai/courses/long-term-agentic-memory-with-langgraph), de DeepLearning.AI con LangChain. Dura 1 hora y 24 minutos.
- Liu et al. (2024), [*Lost in the Middle: How Language Models Use Long Contexts*](https://aclanthology.org/2024.tacl-1.9/), y Hong, Troynikov y Huber (2025), [*Context Rot*](https://www.trychroma.com/research/context-rot).
- La documentación de LangChain sobre [context engineering](https://docs.langchain.com/oss/python/langchain/context-engineering) y sobre la [memoria de corto plazo](https://docs.langchain.com/oss/python/langchain/short-term-memory).
- Los programas de la sesión, para explorar en casa: [la ventana se llena](programas/ventana.html) y [recortar, resumir, limitar](programas/controles.html). Ábrelos desde el índice de la sesión.
