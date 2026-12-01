# Laboratorio 5A: la descripción decide

*Agentes de IA (aplicado) · Sesión 5 · Bloque 5.1*

En este laboratorio cambias la definición de dos herramientas parecidas y mides qué decide el agente. El agente es el asistente de desarrollo de FotoNube, una app de fotos ficticia. Busca issues y pull requests en su repositorio. Cambias la descripción, el nombre de un parámetro y el tipo de otro, un factor a la vez. Mides las elecciones correctas, los argumentos correctos, los pasos y el costo. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_5A_la_descripcion_decide.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, las variantes de las herramientas, la traza y las pruebas |
| `datos/` | Un archivo JSON, `repositorio_5A.json`, con el repositorio ficticio, las instrucciones del asistente, los pedidos y los bancos de casos |
| `grabaciones/` | Respuestas reales del modelo, con sus llamadas a herramientas, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos de la sesión 4.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. Las herramientas sí corren, sobre el repositorio del laboratorio.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, la clase son unas 200 llamadas al modelo. Todo el laboratorio cuesta unos dos centavos y medio de dólar. Para ir más rápido, baja `INTENTOS` a 1 en la sección 1.2. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_5A_la_descripcion_decide.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. La tercera herramienta y sus casos van en la sección 7. La sección 8 del notebook explica cómo guardarlo y cómo se califica.
