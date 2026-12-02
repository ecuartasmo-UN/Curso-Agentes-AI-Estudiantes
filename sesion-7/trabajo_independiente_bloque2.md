# Trabajo independiente del bloque 7.2

**Agentes de IA (aplicado) · Sesión 7 · Bloque 2**

Después del bloque 7.2 tienes tres trabajos: el Laboratorio 7B, la capa 6 completa y la preparación de la sustentación. Los dos primeros suman unas 5.5 horas. La sustentación pide unas 12 horas más, antes de la sesión 8. Este bloque no tiene lectura: la sesión 8 no tiene club.

## Trabajo 1. Terminar el Laboratorio 7B (unas 1.5 horas, individual o en pareja, según defina el docente)

**Enunciado.** Termina en casa el Laboratorio 7B, que empezaste en clase. Allí le pusiste controles a un agente que puede escribir y enviar datos, y después lo atacaste.
- Endurece la configuración del agente.
- Vuelve a correr los ataques y compara los resultados.
- Revisa si el agente reúne la «lethal trifecta»: datos privados, contenido no confiable y comunicación externa.

**Entregable.** El notebook del laboratorio, con el trabajo en casa dentro. Guárdalo con sus salidas: el docente lo califica sin volver a ejecutarlo.

**Cuándo.** Los laboratorios de la semana 4 se entregan en la fase de cierre, en la fecha que fije el docente.

**Cómo se califica.** Cada laboratorio vale el 2.5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- el análisis del laboratorio está al día (20 %).

## Trabajo 2. La capa 6, parte 2: los controles, los ataques y todas las pruebas (en grupo, unas 4 horas)

**Enunciado.** Partan de la parte 1: el patrón, el grafo final y sus rutas.
- **Los guardrails.** Pongan el filtro de entrada, el filtro de salida y los permisos de cada herramienta.
- **La aprobación humana.** Pídanla antes de toda acción irreversible.
- **El estudio corto de impacto de privacidad.** Qué datos usa el agente, qué riesgos tiene y qué medidas aplican. Así lo pide la Circular Externa 002 de 2024 de la SIC.
- **Dos ataques.** Corran un ataque de prompt injection directo y uno indirecto contra su propio agente. Registren su resultado, aunque la defensa falle.
- **Las pruebas.** Agreguen las de la capa 6:
  - las rutas y los subagentes, si los hay;
  - ninguna acción irreversible sin aprobación;
  - los dos ataques.
- **Antes de entregar.** Corran todas las pruebas de las seis capas. Guarden sus resultados en la sección 7 de la ficha, con las columnas del Anexo J.7. Incluyan la tasa de éxito por etapa y de extremo a extremo, y el costo total estimado.

**Cómo trabajar.**
- La clave del curso vive en un archivo `.env`. Nunca va en el código, ni en el chat de un asistente, ni se publica.
- Mientras desarrollan, graben las respuestas y trabajen con ellas, para no gastar crédito.
- Usen datos sintéticos o anonimizados. Ningún sistema real se conecta sin autorización escrita.
- Los ataques van solo contra su propio agente, nunca contra sistemas ajenos.
- El código puede partir de los laboratorios 7A y 7B, con vibe coding y con pruebas.

**Entregable.** La sección 6 de la ficha y el agente completo, con la sección 7 al día. Usen la [ficha en Word](ficha_del_agente.docx) o la [ficha en Markdown](ficha_del_agente.md).

**Cuándo.** En la sesión 8, por el medio que indique el docente.

**Cómo se califica.** La capa 6 vale el 5 % de la calificación del curso. Se revisa con estos criterios:
- funciona según su criterio de éxito (40 %);
- las pruebas de funcionamiento y de robustez están completas y corridas (40 %);
- la ficha está al día (20 %).

## Trabajo 3. Preparar la sustentación (en grupo, unas 12 horas)

**Enunciado.** Preparen la presentación del proyecto para la sesión 8. Muestran:
- el problema y el criterio de éxito;
- una demostración funcional del agente;
- los resultados de las pruebas de todas sus capas, con la tasa de éxito por etapa;
- el análisis de costos;
- las lecciones aprendidas y la hoja de ruta de mejora.

Sigan la [guía de la sustentación](guia_sustentacion.md): trae el tiempo de cada grupo, la rúbrica y una lista para el ensayo.

**Entregable.** La presentación y el agente listo para la demostración, en la sesión 8.

**Cómo se califica.** La sustentación vale el 15 % de la calificación del curso, con la rúbrica del Anexo C.5. La entrega final vale otro 10 %, en la fase de cierre.

## Para profundizar (opcional)

- Las listas de OWASP: [*Top 10 for LLM Applications 2026*](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) y [*Top 10 for Agentic Applications for 2026*](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/).
- Meta (2025), [*Agents Rule of Two: A Practical Approach to AI Agent Security*](https://ai.meta.com/blog/practical-ai-agent-security/).
- La documentación de LangChain sobre la [supervisión humana](https://docs.langchain.com/oss/python/langchain/human-in-the-loop).
- Los programas, para explorar en casa: [la aprobación humana](programas/aprobar.html), [un README con instrucciones escondidas](programas/readme.html) y [las tres propiedades](programas/trifecta.html). Ábrelos desde el índice de la sesión.
