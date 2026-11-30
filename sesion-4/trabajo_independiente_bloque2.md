# Trabajo independiente del bloque 4.2

**Agentes de IA (aplicado) · Sesión 4 · Bloque 2**

Después del bloque 4.2 tienes tres trabajos: el Laboratorio 4B, la capa 3 completa y la lectura del bloque 5.1. Suman unas 6.5 horas.

## Trabajo 1. Terminar el Laboratorio 4B (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 4B, que empezaste en clase. Allí resolviste el triaje de los reportes de FotoNube de tres formas: un LLM directo, un flujo y un agente.
- Escribe qué forma recomendarías para la tarea, y por qué.
- Apóyate en la tabla del laboratorio: la tasa de éxito, los pasos, el costo y la latencia de cada forma.

**Entregable.** El notebook del laboratorio, con tu recomendación dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** En la fecha que fije el docente. Los laboratorios de cada semana se entregan al inicio de la semana siguiente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 3, parte 2: decidir, construir, probar y entregar (en grupo, unas 4 horas)

**Enunciado.** Partan de la anatomía y de las trazas esperadas de la parte 1.
- **Decidan** qué partes del proyecto son flujo y cuáles agente, con su razón. Usen el árbol de decisión y los tres criterios del bloque 4.2.
- **Dibujen el grafo** final, a mano o con Mermaid. Marquen las aristas condicionales.
- **Construyan su esqueleto** en LangGraph con la [plantilla del curso para la capa 3](labs/plantilla_capa3.zip), que se publica con los laboratorios. Las herramientas pueden ser simuladas: se construyen en la capa 4.
- **Corran las pruebas** de la capa:
  - cada nodo, con entradas fijas;
  - la ruta esperada en sus casos;
  - la condición de parada y el límite de pasos;
  - un caso que no necesita herramientas.
- **Registren** cada prueba en la tabla de resultados de la sección 3. Anoten su forma, sus pasos, sus tokens, su costo y su latencia.

**Si basta un flujo.** Si el criterio muestra que su proyecto no necesita un agente, ajusten la idea con el docente en esta capa.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Usen datos sintéticos o anonimizados. Revisen los que genere un LLM antes de usarlos.
- Pueden usar vibe coding (generar el código describiéndolo), siempre con sus pruebas. El código puede partir de los laboratorios 4A y 4B.

**Entregable.** Un solo envío por grupo, con dos partes:
- la sección 3 de la ficha del agente, completa: las partes 1 y 2, el grafo, la decisión, los nodos, las pruebas y la tabla de resultados;
- el código de la capa, con sus resultados.

Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** Al inicio del bloque 5.1, por el medio que indique el docente.

**Cómo se califica.** La capa 3 vale el 5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- la ficha está al día (20 %).

## Trabajo 3. La lectura del bloque 5.1 (individual, unas 1 hora)

**Lectura.** Anthropic (Ken Aizawa) (2025, 11 de septiembre). *Writing effective tools for AI agents*.
- Página: https://www.anthropic.com/engineering/writing-tools-for-agents
- Tiene unas 3 200 palabras y solo está en inglés. La página firma hoy «Ken A».
- Para el club bastan dos secciones de «Principles for writing effective tools»: «Returning meaningful context from your tools» y «Prompt-engineering your tool descriptions».

**Preguntas guía para el club de lectura:**
1. **La respuesta de una herramienta.** Elige una herramienta de tu agente. Según la lectura, ¿qué debería devolver, y qué debería dejar por fuera?
2. **Como para alguien nuevo.** Escribe la descripción y los nombres de los parámetros de esa herramienta con los consejos de la lectura. ¿Qué cambió frente a tu primera versión?

**Entregable.** Lleva tus respuestas a la discusión del club de lectura del bloque 5.1. Pueden ser notas breves, de media página.

**Cómo se califica.** El club de lectura se califica por tu participación en la discusión. Las preguntas guía la preparan; no son un examen y no se entregan.

## Para profundizar (opcional)

- La documentación de LangGraph sobre [flujos y agentes](https://docs.langchain.com/oss/python/langgraph/workflows-agents) y sobre [cómo probar un grafo](https://docs.langchain.com/oss/python/langgraph/test).
- Kapoor et al. (2025), [*AI Agents That Matter*](https://arxiv.org/abs/2407.01502): por qué medir el costo junto con los aciertos.
- Los programas de la sesión, para explorar en casa: [leer un grafo](programas/leer-grafo.html) y [la cuenta de los errores](programas/errores.html). Ábrelos desde el índice de la sesión.
