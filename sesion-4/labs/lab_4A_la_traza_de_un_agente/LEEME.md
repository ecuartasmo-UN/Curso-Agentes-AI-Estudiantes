# Laboratorio 4A: la traza de un agente

*Agentes de IA (aplicado) · Sesión 4 · Bloque 4.1*

En este laboratorio ejecutas un agente creado con `create_agent` y lees su traza, paso a paso. El agente es el asistente de dependencias de FotoNube, una app de fotos ficticia: consulta las versiones de sus paquetes con dos herramientas. Mides los pasos, las llamadas a herramientas, los tokens, el costo y si el agente terminó. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_4A_la_traza_de_un_agente.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, la traza, sus medidas, el dibujo del grafo y las pruebas |
| `datos/` | La tabla ficticia de paquetes, las instrucciones del agente, las preguntas y el banco de casos |
| `grabaciones/` | Respuestas reales del modelo, con sus llamadas a herramientas, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos de la sesión 3: `langgraph` ya venía en la lista.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. Las herramientas sí corren, sobre la tabla del laboratorio.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, la clase son unas 50 llamadas al modelo, y la parte de casa, unas 70. Todo junto cuesta cerca de un centavo de dólar. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_4A_la_traza_de_un_agente.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. El grafo y tus dos trazas explicadas van en la sección 7. La sección 8 del notebook explica cómo guardarlo y cómo se califica.
