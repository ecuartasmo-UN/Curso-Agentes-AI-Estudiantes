# Laboratorio 6B: documentos propios y memoria

*Agentes de IA (aplicado) · Sesión 6 · Bloque 6.2*

En este laboratorio un agente responde con documentos propios, cita su fuente y recuerda datos entre conversaciones. El agente es el asistente de soporte de FotoNube, una app de fotos ficticia. Busca en la documentación ficticia de su API. Configuras cuántos fragmentos recupera la búsqueda, si la memoria de largo plazo está activa y qué guarda. Mides las recuperaciones, las citas, las abstenciones y los recuerdos correctos. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

El laboratorio también trae la búsqueda de la capa 5: `curso_agentes/busqueda.py`. Tu grupo la puede copiar a su proyecto para buscar en sus propios documentos. La sección 10 del notebook explica cómo.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_6B_documentos_propios_y_memoria.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, la búsqueda BM25 (`busqueda.py`), la memoria y las pruebas |
| `datos/` | Un archivo JSON, `documentacion_6B.json`, con la documentación ficticia, las instrucciones, las preguntas y el banco de casa |
| `grabaciones/` | Respuestas reales del modelo, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos del Laboratorio 6A.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. La búsqueda y la memoria sí corren, en el notebook. La prueba de la recuperación corre con cualquier pregunta, porque no llama al modelo.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, todo el laboratorio cuesta unos dos o tres centavos de dólar. Para ir más rápido, baja `INTENTOS` a 1 en la sección 1.2. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_6B_documentos_propios_y_memoria.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. Tus cuatro preguntas del banco van en la sección 7. La sección 8 del notebook explica cómo guardarlo y cómo se califica.
