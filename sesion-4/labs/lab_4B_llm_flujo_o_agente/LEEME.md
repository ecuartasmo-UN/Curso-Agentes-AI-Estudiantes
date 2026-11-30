# Laboratorio 4B: ¿LLM, flujo o agente?

*Agentes de IA (aplicado) · Sesión 4 · Bloque 4.2*

En este laboratorio resuelves la misma tarea de tres formas y las comparas: un LLM directo, un flujo con rutas fijas y un agente. La tarea es el triaje de los reportes de FotoNube, una app de fotos ficticia: clasificar cada reporte, buscar si es un problema conocido, asignar el equipo y responder. Mides la tasa de éxito, los pasos, el costo, la latencia y las intervenciones humanas. Con eso llenas la primera entrada de la tabla común del curso. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_4B_llm_flujo_o_agente.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, la traza, las tres formas, las pruebas y la tabla común |
| `datos/` | Los reportes ficticios, la tabla de equipos, el problema conocido, los prompts y el banco de reportes |
| `grabaciones/` | Respuestas reales del modelo para las tres formas, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos del Laboratorio 4A.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. El código del flujo y las herramientas del agente sí corren.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, el laboratorio hace unas 180 llamadas al modelo, porque cada caso corre tres veces en cada forma. Todo junto cuesta unos tres centavos de dólar. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_4B_llm_flujo_o_agente.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb». Descarga también `tabla_comun_4B.csv`.

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. Tu recomendación va en la sección 6. La sección 7 del notebook explica cómo guardarlo y cómo se califica.
