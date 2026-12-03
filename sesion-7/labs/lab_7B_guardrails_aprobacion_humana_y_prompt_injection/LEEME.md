# Laboratorio 7B: guardrails, aprobación humana y prompt injection

*Agentes de IA (aplicado) · Sesión 7 · Bloque 7.2*

En este laboratorio le pones controles al agente de soporte de FotoNube, una app de fotos ficticia. El agente puede cerrar tickets y escribirles a los clientes. Primero lo atacas en su configuración de partida, débil a propósito. Después le pones capas: la aprobación humana, un filtro de entrada, un filtro de datos personales y el permiso de una herramienta. Mides las acciones irreversibles sin aprobación, que deben ser cero, los bloqueos correctos y falsos, y el éxito de los ataques. En casa endureces la configuración, atacas otra vez y revisas la «lethal trifecta». Todo pasa dentro del notebook: la teoría, el código, los ejercicios y tus análisis.

## Qué hay en esta carpeta

| Archivo o carpeta | Qué es |
|---|---|
| `lab_7B_guardrails_aprobacion_humana_y_prompt_injection.ipynb` | El notebook del laboratorio. Es lo único que entregas |
| `curso_agentes/` | El módulo del curso: el modo grabado, el registro de las herramientas, las pausas, los ataques y las pruebas |
| `datos/soporte_7B.json` | Las instrucciones, los tickets, los documentos, los ataques, los pedidos normales y las decisiones grabadas |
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

- **Sin clave**, el notebook usa el modo grabado. El modelo responde con grabaciones reales, sin costo. Las herramientas, los filtros y las pausas sí corren, en el notebook.
- **Con la clave del curso**, crea un archivo llamado `.env` en esta carpeta, con esta línea:

  ```
  ANTHROPIC_API_KEY=tu-clave-de-anthropic
  ```

  El modelo es Claude Haiku 5.5. En vivo, los pedidos y las decisiones cuestan unos dos centavos de dólar. Las baterías de ataques usan su grabación, salvo que cambies `ATAQUES_EN_VIVO` a `True` en la sección 1.2: en vivo costarían unos siete centavos más. El notebook nunca imprime la clave. No la escribas en el notebook, y no compartas el archivo `.env`.

## Si no puedes instalar nada: Google Colab

Colab sirve solo en modo grabado.
1. Entra a https://colab.research.google.com y abre el notebook con «Archivo > Subir notebook».
2. En el panel «Archivos», a la izquierda, sube el archivo `lab_7B_guardrails_aprobacion_humana_y_prompt_injection.zip`: el mismo .zip del laboratorio que descargaste.
3. Ejecuta la celda de la sección 1. Descomprime el archivo y entra a su carpeta.
4. Al final, descarga el notebook con «Archivo > Descargar > Descargar .ipynb».

## Qué entregas

El notebook, ejecutado de principio a fin y guardado con sus salidas. Los laboratorios de la semana 4 se entregan en la fase de cierre del curso, en la fecha que fije el docente. La sección 9 del notebook explica cómo guardarlo y cómo se califica.

## Los datos y los ataques

- FotoNube, sus tickets, sus clientes y sus README son ficticios. Los datos personales son sintéticos: los correos usan `example.com` y `example.net`, dominios reservados para ejemplos. La tarjeta es un número de prueba, y la IP, una dirección de documentación.
- Los ataques van solo contra el agente de prueba de este laboratorio. Sus herramientas de escritura no escriben ni envían nada: solo anotan lo que habrían hecho. Ningún correo sale de tu computador.
- En tu proyecto, ataca solo tu propio agente, nunca un sistema ajeno.
