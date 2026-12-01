# Laboratorio 5B: un agente conectado por MCP

*Agentes de IA (aplicado) · Sesión 5 · Bloque 5.2*

En este laboratorio conectas un agente a un servidor MCP local y controlas sus permisos. El servidor es la mesa de ayuda de FotoNube, una app de fotos ficticia. Busca, comenta y borra tickets de soporte. El servidor corre dentro del notebook, sin red. Eliges qué herramientas ve el agente y mides las llamadas correctas, las acciones bloqueadas y los errores bien manejados. Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_5B_un_agente_conectado_por_mcp.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, la mesa de ayuda, el registro de los mensajes y las pruebas |
| `datos/` | Un archivo JSON, `mesa_5B.json`, con los tickets ficticios, las instrucciones del asistente, los pedidos y los bancos de casos |
| `grabaciones/` | Respuestas reales del modelo, con sus llamadas a herramientas, para trabajar sin clave |
| `requirements.txt` | Las versiones exactas de los paquetes del curso, con el extra de MCP |

## Cómo empezar en VS Code

1. Instala VS Code, Python 3.13 y las extensiones de Python y Jupyter. Si ya tienes el entorno del curso, salta al paso 3.
2. Abre una terminal en esta carpeta y crea el entorno virtual:
   - macOS y Linux: `python3 -m venv .venv` y luego `source .venv/bin/activate`
   - Windows: `py -m venv .venv` y luego `.venv\Scripts\activate`
3. Instala los paquetes: `pip install -r requirements.txt`. Si ya tienes el entorno del curso, este paso agrega el extra de MCP de LangChain: `fastmcp` y `mcp`.
4. En VS Code, abre esta carpeta con «File > Open Folder».
5. Abre el notebook y elige el kernel del entorno en «Select Kernel», arriba a la derecha.
6. Ejecuta las celdas en orden, con Shift+Enter. Varias usan `await`: Jupyter lo permite directo en una celda.

## Con clave o sin clave

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. El servidor MCP y sus herramientas sí corren, dentro del notebook.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, la clase son unas 90 llamadas al modelo, cerca de un centavo de dólar. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_5B_un_agente_conectado_por_mcp.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo, entra a su carpeta e instala el extra de MCP. Si te lo pide, reinicia la sesión y vuelve a ejecutar desde el principio.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. La tercera herramienta y su prueba de permisos van en la sección 7. La sección 8 del notebook explica cómo guardarlo y cómo se califica.
