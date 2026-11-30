# Trabajo independiente del bloque 5.1

**Agentes de IA (aplicado) · Sesión 5 · Bloque 1**

Después del bloque 5.1 tienes tres trabajos: el Laboratorio 5A, la capa 4 parte 1 y la lectura del bloque 5.2. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 5A (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 5A, que empezaste en clase. Allí cambiaste la descripción y los nombres de los parámetros de dos herramientas parecidas, y mediste qué decidía el agente.
- Escribe la descripción de una tercera herramienta para el asistente de desarrollo de FotoNube.
- Agrega sus casos de prueba: los pedidos, la herramienta esperada y sus argumentos.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 4, parte 1: las herramientas y sus casos (en grupo, unas 4 horas)

**Enunciado.** Definan las herramientas de su agente y pruébenlas con sus casos.
- **La tabla de herramientas.** Para cada una: el nombre, la descripción, los parámetros con su tipo, qué devuelve y cómo falla. El permiso y el nivel de riesgo se agregan en la parte 2, después del bloque 5.2.
- **Su código con `@tool`.** Con datos simulados o sintéticos, conectado al esqueleto de la capa 3. Pueden usar vibe coding (generar el código describiéndolo), siempre con pruebas.
- **Los casos de elección y de argumentos.** Para cada caso de la capa 1, la herramienta que esperan y sus argumentos.
- **Un pedido que no necesita ninguna herramienta.** Es un caso de robustez: el agente debe responder sin llamarlas.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Usen datos sintéticos o anonimizados. Ningún agente se conecta a sistemas reales de una organización sin su autorización escrita.

**Entregable.** La sección 4 de la ficha del agente, con la tabla y los casos de la parte 1. Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md). Si ya tienen su ficha, copien en ella la sección 4.

**Cuándo.** Llévenla al bloque 5.2. No se califica por separado: la capa 4 completa se entrega al inicio del bloque 6.1.

**Cómo se califica.** Con la capa 4 completa, que vale el 5 % de la calificación del curso. Los criterios están en el trabajo independiente del bloque 5.2.

## Trabajo 3. La lectura del bloque 5.2 (individual, unas 1 hora)

**Lectura.** Anthropic (Adam Jones y Conor Kelly) (2025, 4 de noviembre). *Code execution with MCP: Building more efficient agents*.
- Página: https://www.anthropic.com/engineering/code-execution-with-mcp
- Tiene unas 1 900 palabras, con sus bloques de código, y solo está en inglés.
- Para el club bastan las secciones «Excessive token consumption from tools makes agents less efficient» y «Code execution with MCP improves context efficiency», y el párrafo sobre el entorno seguro al final de «Benefits of code execution with MCP».
- Tuvo críticas. Simon Willison notó que no trae código para probar la propuesta: [su comentario](https://simonwillison.net/2025/Nov/4/code-execution-with-mcp/). En el repositorio de MCP, una [discusión](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/1780) la llamó riesgosa y frágil.

**Preguntas guía para el club de lectura:**
1. **Lo que cargas en cada llamada.** Suma las definiciones de las herramientas de tu agente y lo que puede devolver cada una. Según la lectura, ¿qué parte pasaría por el contexto del modelo sin necesidad?
2. **Código en lugar de llamadas.** La lectura propone que el agente escriba código que llama las herramientas. ¿En qué paso de tu agente ganarías algo, y qué riesgo agregarías, según el nivel de riesgo de tus herramientas?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 5.2. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- El curso gratuito [*Introduction to Model Context Protocol*](https://academy.claude.com/courses/introduction-to-model-context-protocol), de Anthropic Academy. Dura cerca de 1 hora y pide saber leer Python.
- El artículo clásico: Schick et al. (2023), [*Toolformer: Language Models Can Teach Themselves to Use Tools*](https://arxiv.org/abs/2302.04761).
- La documentación de LangChain sobre [herramientas](https://docs.langchain.com/oss/python/langchain/tools).
- Los programas de la sesión, para explorar en casa: [una llamada a una herramienta](programas/llamada.html), [del decorador al esquema](programas/decorador.html) y [agrega herramientas](programas/herramientas.html). Ábrelos desde el índice de la sesión.
