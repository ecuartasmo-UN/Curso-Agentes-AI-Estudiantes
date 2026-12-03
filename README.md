# Agentes de IA (aplicado)

**Material para estudiantes** · Especialización en Inteligencia Artificial · UNAL Manizales

Aquí están las presentaciones, los documentos y los laboratorios de cada sesión del curso. Cada sesión tiene su carpeta.

## Sesiones

| Carpeta | Sesión | Contenido |
|---|---|---|
| [`sesion-1/`](sesion-1/) | Apertura del curso y del proyecto | Dos charlas, las diapositivas del trabajo en grupos, la ficha inicial, la guía del proyecto y el trabajo independiente |
| [`sesion-2/`](sesion-2/) | Introducción a los modelos de lenguaje | Las presentaciones de los bloques 2.1 y 2.2, la ficha del agente, el trabajo independiente de cada bloque y los laboratorios 2A y 2B |
| [`sesion-3/`](sesion-3/) | Prompting y uso de APIs | Las presentaciones de los bloques 3.1 y 3.2, la ficha, el trabajo independiente y los laboratorios 3A y 3B |
| [`sesion-4/`](sesion-4/) | De los LLMs a los agentes | Las presentaciones de los bloques 4.1 y 4.2, la ficha, el trabajo independiente, los programas, los laboratorios 4A y 4B y la plantilla de la capa 3 |
| [`sesion-5/`](sesion-5/) | Uso de herramientas | Las presentaciones de los bloques 5.1 y 5.2, la ficha, el trabajo independiente, los programas y los laboratorios 5A y 5B |
| [`sesion-6/`](sesion-6/) | Context engineering: conocimiento y memoria | Las presentaciones de los bloques 6.1 y 6.2, la ficha, el trabajo independiente, los programas y los laboratorios 6A y 6B |
| [`sesion-7/`](sesion-7/) | Orquestación: patrones, confiabilidad y supervisión humana | Las presentaciones de los bloques 7.1 y 7.2, la ficha, el trabajo independiente, la guía de la sustentación, los programas y los laboratorios 7A y 7B |

## Cómo ver las presentaciones

**En línea:** abre **https://ecuartasmo-un.github.io/Curso-Agentes-AI-Estudiantes/** y entra a la sesión.

**Sin conexión:**
1. Descarga el repositorio: botón **Code** → **Download ZIP**. También puedes clonarlo con git.
2. Abre el `index.html` de la sesión, por ejemplo `sesion-2/index.html`, con doble clic, en Chrome, Edge o Firefox. No necesita servidor.
3. Desde el índice entras a cada presentación y a cada documento. Las guías en Markdown se abren en GitHub, así que esas sí necesitan internet.

**Teclas en las presentaciones:**

| Tecla | Qué hace |
|---|---|
| → o espacio | Avanza |
| ← | Retrocede |
| ↓ y ↑ | Abren y cierran las diapositivas de consulta |
| F | Pone pantalla completa |
| Esc | Muestra todas las diapositivas |
| T | Cambia entre el tema oscuro y el claro |

## Documentos de la sesión 1

- [Ficha inicial en Word](sesion-1/ficha_inicial.docx): el formato que llena cada grupo.
- [Ficha inicial en Markdown](sesion-1/ficha_inicial.md): la misma plantilla, con una guía por campo.
- [Guía para plantear un proyecto agéntico](sesion-1/guia_proyecto_agentico.md): los cinco pasos de la charla 2.
- [Trabajo independiente](sesion-1/trabajo_independiente.md): completar la ficha y la lectura de la sesión 2.

## Documentos de la sesión 2

- [Ficha del agente en Word](sesion-2/ficha_del_agente.docx): la ficha del proyecto, que crece con cada capa.
- [Ficha del agente en Markdown](sesion-2/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 2.1](sesion-2/trabajo_independiente_bloque1.md): el Laboratorio 2A, los casos de la capa 1 y la lectura del bloque 2.2.
- [Trabajo independiente del bloque 2.2](sesion-2/trabajo_independiente_bloque2.md): el Laboratorio 2B, la capa 1 completa y la lectura del bloque 3.1.

## Laboratorios de la sesión 2

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 2A: capacidades y límites de un LLM](sesion-2/labs/lab_2A_capacidades_limites/): preguntas a un LLM con LangChain, comparadas con la respuesta esperada.
- [Laboratorio 2B: elegir el modelo](sesion-2/labs/lab_2B_elegir_modelo/): varios modelos en la misma tarea, con su calidad, su costo por acierto y su latencia.

## Documentos de la sesión 3

- [Ficha del agente en Word](sesion-3/ficha_del_agente.docx): la ficha del proyecto, ahora con la sección 2, las instrucciones.
- [Ficha del agente en Markdown](sesion-3/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 3.1](sesion-3/trabajo_independiente_bloque1.md): el Laboratorio 3A, la capa 2 parte 1 y la lectura del bloque 3.2.
- [Trabajo independiente del bloque 3.2](sesion-3/trabajo_independiente_bloque2.md): el Laboratorio 3B, la capa 2 completa y la lectura del bloque 4.1.

## Laboratorios de la sesión 3

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 3A: del chat a la API con salidas estructuradas](sesion-3/labs/lab_3A_salidas_estructuradas/): tickets de soporte en JSON, validados con Pydantic.
- [Laboratorio 3B: configurar un prompt](sesion-3/labs/lab_3B_configurar_un_prompt/): cuatro variantes de un prompt, comparadas en aciertos, costo, latencia y consistencia.

## Documentos de la sesión 4

- [Ficha del agente en Word](sesion-4/ficha_del_agente.docx): la ficha del proyecto, ahora con la sección 3, el ciclo del agente.
- [Ficha del agente en Markdown](sesion-4/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 4.1](sesion-4/trabajo_independiente_bloque1.md): el Laboratorio 4A, la capa 3 parte 1 y la lectura del bloque 4.2.
- [Trabajo independiente del bloque 4.2](sesion-4/trabajo_independiente_bloque2.md): el Laboratorio 4B, la capa 3 completa y la lectura del bloque 5.1.

## Laboratorios de la sesión 4

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 4A: la traza de un agente](sesion-4/labs/lab_4A_la_traza_de_un_agente/): el asistente de dependencias de FotoNube, creado con `create_agent`, y su traza paso a paso.
- [Laboratorio 4B: ¿LLM, flujo o agente?](sesion-4/labs/lab_4B_llm_flujo_o_agente/): el triaje de los reportes de FotoNube de tres formas, comparadas en la tabla común.
- [Plantilla del curso para la capa 3](sesion-4/labs/plantilla_capa3/): el esqueleto de un grafo en LangGraph, con el triaje del 4B como ejemplo y sus pruebas. No se califica: se califica la capa 3 que construyes con ella.

## Documentos de la sesión 5

- [Ficha del agente en Word](sesion-5/ficha_del_agente.docx): la ficha del proyecto, ahora con la sección 4, las herramientas.
- [Ficha del agente en Markdown](sesion-5/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 5.1](sesion-5/trabajo_independiente_bloque1.md): el Laboratorio 5A, la capa 4 parte 1 y la lectura del bloque 5.2.
- [Trabajo independiente del bloque 5.2](sesion-5/trabajo_independiente_bloque2.md): el Laboratorio 5B, la capa 4 completa y la lectura del bloque 6.1.

## Laboratorios de la sesión 5

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 5A: la descripción decide](sesion-5/labs/lab_5A_la_descripcion_decide/): cómo la definición de dos herramientas parecidas cambia lo que decide el agente de FotoNube.
- [Laboratorio 5B: un agente conectado por MCP](sesion-5/labs/lab_5B_un_agente_conectado_por_mcp/): la mesa de ayuda de FotoNube como servidor MCP local, y los permisos del agente según el riesgo.

## Documentos de la sesión 6

- [Ficha del agente en Word](sesion-6/ficha_del_agente.docx): la ficha del proyecto, ahora con la sección 5, el contexto.
- [Ficha del agente en Markdown](sesion-6/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 6.1](sesion-6/trabajo_independiente_bloque1.md): el Laboratorio 6A, la capa 5 parte 1 y la lectura del bloque 6.2.
- [Trabajo independiente del bloque 6.2](sesion-6/trabajo_independiente_bloque2.md): el Laboratorio 6B, la capa 5 completa y la lectura del bloque 7.1.

## Laboratorios de la sesión 6

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 6A: la ventana de contexto](sesion-6/labs/lab_6A_la_ventana_de_contexto/): qué recibe el modelo en cada paso de un agente, y cómo controlarlo: recortar, resumir y limitar.
- [Laboratorio 6B: documentos propios y memoria](sesion-6/labs/lab_6B_documentos_propios_y_memoria/): un agente que busca en documentos de FotoNube, cita su fuente, se abstiene si no sabe y recuerda. Trae la búsqueda de la capa 5.

## Documentos de la sesión 7

- [Ficha del agente en Word](sesion-7/ficha_del_agente.docx): la ficha del proyecto, ahora con la sección 6, la orquestación, y las guías de las secciones 7 y 8.
- [Ficha del agente en Markdown](sesion-7/ficha_del_agente.md): la misma ficha, con una guía por campo.
- [Trabajo independiente del bloque 7.1](sesion-7/trabajo_independiente_bloque1.md): el Laboratorio 7A, la capa 6 parte 1 y la lectura del bloque 7.2.
- [Trabajo independiente del bloque 7.2](sesion-7/trabajo_independiente_bloque2.md): el Laboratorio 7B, la capa 6 completa y la preparación de la sustentación.
- [Guía de la sustentación](sesion-7/guia_sustentacion.md): qué presenta cada grupo en la sesión 8, cómo se reparte el tiempo y la rúbrica.

## Laboratorios de la sesión 7

Cada laboratorio es una carpeta con un notebook de Jupyter. Su `LEEME.md` explica cómo abrirlo en VS Code y qué se entrega.

- [Laboratorio 7A: patrones y modos de fallo](sesion-7/labs/lab_7A_patrones_y_modos_de_fallo/): un enrutador, una cadena y un supervisor con dos subagentes, y sus fallas. Compara cada patrón con un solo agente y trae la tabla común del curso.
- [Laboratorio 7B: guardrails, aprobación humana y prompt injection](sesion-7/labs/lab_7B_guardrails_aprobacion_humana_y_prompt_injection/): controles para un agente de soporte que escribe y envía datos, y ataques contra él. Los ataques van solo contra el agente de prueba, con datos ficticios.

Para trabajar un laboratorio en tu computador, descarga el repositorio completo (**Code** → **Download ZIP**) y abre la carpeta del laboratorio en VS Code.

## Imágenes

Cada imagen lleva su fuente al pie de la diapositiva. Algunas tienen derechos reservados: se usan aquí con fines educativos y con su crédito. Los logotipos solo identifican cada producto.
