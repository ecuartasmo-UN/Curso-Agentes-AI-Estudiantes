# Trabajo independiente del bloque 6.2

**Agentes de IA (aplicado) · Sesión 6 · Bloque 2**

Después del bloque 6.2 tienes tres trabajos: el Laboratorio 6B, la capa 5 completa y la lectura del bloque 7.1. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 6B (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 6B, que empezaste en clase. Allí un agente respondió con documentos propios, citó su fuente y recordó datos entre conversaciones.
- Agrega tres preguntas, cada una con su documento esperado.
- Agrega una pregunta sin respuesta en los documentos.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 5, parte 2: fuentes, memoria, pruebas y entrega (en grupo, unas 4 horas)

**Enunciado.** Partan del inventario del contexto de la parte 1.
- **Las fuentes.** Conecten el agente con sus documentos, con [la búsqueda que publican los laboratorios 6A y 6B](labs/lab_6B_documentos_propios_y_memoria.zip). Es el archivo `curso_agentes/busqueda.py` del Laboratorio 6B. Cada respuesta con datos de un documento lo cita.
- **La memoria.** Si el agente la necesita, agreguen la memoria de largo plazo, con su espacio y sin datos personales.
- **Las pruebas.** Corran, como mínimo:
  - la recuperación correcta y la cita de la fuente;
  - la abstención cuando el dato no está;
  - el recuerdo entre conversaciones, si el agente usa memoria;
  - un caso con dos fuentes que se contradicen.
- **Los resultados.** Registren cada prueba en la tabla de resultados de la ficha, con las columnas del Anexo J.7. Completen la sección 5.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Usen documentos sintéticos o anonimizados. La memoria nunca guarda datos personales.
- El código puede partir de los laboratorios 6A y 6B, con vibe coding y con pruebas.

**Entregable.** Un solo envío por grupo, con dos partes:
- la sección 5 de la ficha del agente, completa, con su tabla de resultados;
- el código de la capa, con sus resultados.

Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** Al inicio del bloque 7.1, por el medio que indique el docente.

**Cómo se califica.** La capa 5 vale el 5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- la ficha está al día (20 %).

## Trabajo 3. La lectura del bloque 7.1 (individual, unas 1 hora)

**Lectura.** Greshake, K., Abdelnabi, S., Mishra, S., Endres, C., Holz, T. y Fritz, M. (2023). *Not What You've Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection*. AISec '23.
- Versión abierta en arXiv: https://arxiv.org/abs/2302.12173
- La versión de arXiv tiene 33 páginas y solo está en inglés. Para el club bastan las páginas 1 a 13: el resto son referencias y anexos.

**Preguntas guía para el club de lectura:**
1. **Lo que lee tu agente.** ¿Qué contenido que no controlas lee tu agente: documentos, correos, páginas o resultados de herramientas? ¿De dónde viene cada uno?
2. **Una instrucción escondida.** Elige uno de esos contenidos. Si alguien escondiera ahí una instrucción, ¿qué podría hacer tu agente con sus herramientas actuales?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 7.1. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- Lewis et al. (2020), [*Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*](https://arxiv.org/abs/2005.11401), el artículo que dio nombre a RAG.
- Li et al. (2024), [*Retrieval Augmented Generation or Long-Context LLMs?*](https://aclanthology.org/2024.emnlp-industry.66/), con su propuesta de autoruta.
- La documentación de LangChain sobre la [memoria](https://docs.langchain.com/oss/python/concepts/memory) y la [memoria de largo plazo](https://docs.langchain.com/oss/python/langchain/long-term-memory).
- Los programas de la sesión, para explorar en casa: [una pregunta y su cita](programas/rag.html) y [la memoria entre conversaciones](programas/memoria.html). Ábrelos desde el índice de la sesión.
