# Trabajo independiente del bloque 4.1

**Agentes de IA (aplicado) · Sesión 4 · Bloque 1**

Después del bloque 4.1 tienes tres trabajos: el Laboratorio 4A, la capa 3 parte 1 y la lectura del bloque 4.2. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 4A (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 4A, que empezaste en clase. Allí corriste el asistente de dependencias de FotoNube y leíste su traza.
- Dibuja el grafo del agente: sus nodos, sus aristas y cuándo termina.
- Explica cada paso de dos trazas: qué hizo el modelo, qué devolvió cada herramienta y por qué terminó.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 3, parte 1: la anatomía y las trazas esperadas (en grupo, unas 4 horas)

**Enunciado.** Describan el agente de su proyecto antes de construirlo.
- **La anatomía.** Sus cinco piezas: el modelo, las instrucciones, las herramientas, la memoria y el contexto, y el ciclo de ejecución. Las herramientas van solo con su nombre y su propósito: se definen en la capa 4.
- **Tres trazas esperadas, escritas a mano.** Tomen tres casos de la capa 1. Para cada uno, escriban qué herramienta usa el agente en cada paso y cuándo termina.
- **Un caso sin herramientas.** Uno de los tres casos no debe necesitarlas.
- **La condición de parada y un límite de pasos.** Digan cuándo termina el agente y qué lo detiene si no termina.
- **Un primer boceto del grafo**, a mano o con Mermaid.

La decisión entre flujo y agente no va aquí: la toma la parte 2, después del bloque 4.2.

**Entregable.** La sección 3 de la ficha del agente, con sus campos de la parte 1 llenos. Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md). Si ya tienen su ficha, copien en ella la sección 3.

**Cuándo.** Llévenla al bloque 4.2. No se califica por separado: la capa 3 completa se entrega al inicio del bloque 5.1.

**Cómo se califica.** Con la capa 3 completa, que vale el 5 % de la calificación del curso. Los criterios están en el trabajo independiente del bloque 4.2.

## Trabajo 3. La lectura del bloque 4.2 (individual, unas 1 hora)

**Lectura.** OpenAI (2025, abril). *A practical guide to building agents*.
- PDF: https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- Tiene 34 páginas, unas 4 000 palabras, y solo está en inglés. El PDF no trae fecha: es de abril de 2025.
- Para el club bastan las secciones «When should you build an agent?», «Selecting your models» y «Orchestration».
- LangChain la criticó por su forma de separar los flujos de los agentes: [*How to think about agent frameworks*](https://www.langchain.com/blog/how-to-think-about-agent-frameworks), de Harrison Chase (2025).

**Preguntas guía para el club de lectura:**
1. **Las condiciones de salida.** La guía dice que el ciclo de un agente corre hasta una condición de salida. ¿Cuáles tendrá tu agente, además de la respuesta final?
2. **Un modelo para cada paso.** La guía recomienda empezar con el modelo más capaz y luego probar modelos más pequeños. ¿Qué nodo de tu grafo podría usar un modelo más barato, y cómo lo comprobarías?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 4.2. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- El curso gratuito [*Introduction to LangGraph (Python)*](https://academy.langchain.com/courses/intro-to-langgraph), de LangChain Academy. Dura unas 6 horas.
- El curso corto [*AI Agents in LangGraph*](https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/), de DeepLearning.AI. Dura cerca de 2 horas y es gratuito por tiempo limitado.
- El artículo de ReAct: Yao et al. (2023), [*ReAct: Synergizing Reasoning and Acting in Language Models*](https://arxiv.org/abs/2210.03629).
- Los programas de la sesión, para explorar en casa: [la traza paso a paso](programas/traza.html) y [el límite de pasos](programas/limite.html). Ábrelos desde el índice de la sesión.
