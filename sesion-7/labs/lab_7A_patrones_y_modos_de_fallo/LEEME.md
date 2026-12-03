# Laboratorio 7A: patrones y modos de fallo

*Agentes de IA (aplicado) · Sesión 7 · Bloque 7.1*

En este laboratorio armas tres patrones de orquestación con el asistente de ingeniería de FotoNube, una app de fotos ficticia: un enrutador, una cadena y un supervisor con dos subagentes. Los comparas con un solo agente y provocas sus fallas: la ruta equivocada, el subagente que falla, el bucle entre agentes y los errores en cascada. Mides las rutas correctas, el éxito por patrón, y el costo y los pasos. En casa analizas la tabla común de las sesiones 4 a 7. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_7A_patrones_y_modos_de_fallo.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, las corridas con sus medidas, las pruebas y la tabla común |
| `datos/ingenieria_7A.json` | Los pedidos, las categorías, las instrucciones, la cadena, el bucle y el banco de casa. Los registros ficticios los genera el módulo |
| `datos/corridas_del_curso_4B_a_6B.csv` | La tabla común del curso: las pruebas de clase de los laboratorios 4B a 6B, corridas en modo grabado |
| `grabaciones/` | Respuestas reales del modelo, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos de los laboratorios 6A y 6B.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. Los grafos, las herramientas y los límites sí corren, en el notebook.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, la corrida completa cuesta unos cuatro centavos de dólar. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_7A_patrones_y_modos_de_fallo.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. Los laboratorios de la semana 4 se entregan en la fase de cierre del curso, en la fecha que fije el docente. La sección 10 del notebook explica cómo guardarlo y cómo se califica.

## Los datos

FotoNube, su equipo, sus pedidos, sus versiones y sus registros son ficticios. No hay datos personales.
