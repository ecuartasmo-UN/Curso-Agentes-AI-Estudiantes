# Laboratorio 6A: la ventana de contexto

*Agentes de IA (aplicado) · Sesión 6 · Bloque 6.1*

En este laboratorio ves qué recibe el modelo en cada llamada de un agente, y lo controlas. El agente es el asistente de soporte de FotoNube, una app de fotos ficticia. Tiene una conversación larga sobre el ticket T-4127 y debe escribir la nota de cierre. Pruebas tres controles: recortar, resumir y limitar. Mides los tokens por paso, el costo y los aciertos. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_6A_la_ventana_de_contexto.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, el inspector del contexto, los controles y las pruebas |
| `datos/` | Un archivo JSON, `conversacion_6A.json`, con la conversación fija y los 3 000 registros ficticios. También las instrucciones, los controles y el banco de preguntas |
| `grabaciones/` | Respuestas reales del modelo, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 4.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Son los mismos del Laboratorio 5A.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. La herramienta y los middleware sí corren, en el notebook.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, las variantes baratas cuestan menos de un centavo de dólar en total. Tres variantes pasan de 100 000 tokens por llamada, y cada llamada cuesta unos USD 0.08. Por eso usan su grabación, salvo que cambies `PERMITIR_LLAMADAS_CARAS` a `True` en la sección 1.2. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_6A_la_ventana_de_contexto.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. Tu configuración recomendada va en la sección 7. La sección 8 del notebook explica cómo guardarlo y cómo se califica.
