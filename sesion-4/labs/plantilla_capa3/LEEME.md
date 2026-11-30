# Plantilla del curso para la capa 3

*Agentes de IA (aplicado) · Sesión 4 · Capa 3 del proyecto*

Esta carpeta es el punto de partida del esqueleto de tu proyecto en LangGraph: el estado, los nodos, las aristas, un nodo que es un agente y las pruebas de la capa 3. Trae un ejemplo que corre de principio a fin: el triaje de los reportes de FotoNube, la app de fotos ficticia del Laboratorio 4B. Tu grupo lo cambia por su proyecto, pieza por pieza: cada pieza que se cambia lleva ✏️ en el notebook.

La plantilla no se califica. Se califica la capa 3 que construyen con ella, con los criterios del trabajo independiente del bloque 4.2.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `plantilla_capa3.ipynb` | El notebook de la plantilla. Lo copian y lo adaptan a su proyecto |
| `curso_agentes/` | El módulo del curso: los modos grabado, en vivo y «grabar», la traza, las pruebas y las tablas |
| `datos/plantilla_capa3.json` | Los datos del ejemplo: las categorías, los problemas conocidos y los prompts. Cámbienlos por los suyos |
| `grabaciones/` | Las respuestas reales del ejemplo. En modo «grabar», aquí quedan también las de su proyecto |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar

1. Copien la carpeta completa para su grupo. Trabajen siempre en la copia.
2. Usen el mismo entorno de los laboratorios 4A y 4B. Si no lo tienen, sigan los pasos del LEEME de esos laboratorios con este `requirements.txt`.
3. En VS Code, abran la carpeta con «File > Open Folder», abran el notebook y elijan el kernel del entorno.
4. Ejecútenlo una vez sin cambios, en modo grabado. Luego cambien una pieza a la vez y ejecuten todo después de cada cambio.

## Los tres modos

- **grabado:** sin clave y sin costo. Sirve para el ejemplo, o para su proyecto después de grabarlo.
- **en vivo:** con su clave en un archivo `.env` de esta carpeta. Cada llamada usa crédito.
- **grabar:** con su clave. Llama al modelo y guarda cada respuesta en `grabaciones/mi_proyecto.json`. Después vuelven al modo grabado y trabajan sin gastar.

El archivo `.env` lleva una línea como `ANTHROPIC_API_KEY=tu-clave-de-anthropic`. La clave nunca va en el código, en el chat de un asistente ni en un repositorio público. No compartan el archivo `.env`.

## Qué entregan con la capa 3

La sección 3 de la ficha del agente, completa, y el código de la capa con sus resultados: esta plantilla adaptada, ejecutada y guardada con sus salidas. La sección 12 del notebook explica cómo adaptarla con un asistente de código y qué revisar.
