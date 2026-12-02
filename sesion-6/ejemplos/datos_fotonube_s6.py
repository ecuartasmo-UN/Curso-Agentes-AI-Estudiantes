"""Los datos ficticios de la sesión 6: la mesa de soporte de FotoNube y la documentación de su API.

FotoNube es una app de fotos ficticia del curso. Sus tickets, sus registros y su documentación también son ficticios.
No hay datos personales: los tickets hablan de «un cliente», sin nombre ni contacto.

Bloque 6.1 (Laboratorio 6A):
- CONVERSACION: una conversación de soporte larga. El dato clave llega al inicio: el ticket T-4127, la versión 4.2.1
  y el error E-2041. Al final, el equipo pide la nota de cierre, que necesita esos datos.
- registros(): la búsqueda en los registros de sincronización. Una consulta amplia devuelve 3 000 líneas.
Bloque 6.2 (Laboratorio 6B):
- DOCUMENTOS: la documentación ficticia de la API de FotoNube, en nueve archivos.
- PREGUNTAS: cada una con su documento y su respuesta esperados. Una no tiene respuesta, y una toca dos documentos
  que se contradicen.
- MEMORIA: el dato que el agente recuerda entre conversaciones: la versión de la app que usa el equipo de soporte.
"""
import random

# ================================================================== bloque 6.1: la conversación de soporte
INSTRUCCIONES = (
    "Eres el asistente de soporte de FotoNube, una app de fotos. Ayudas al equipo de soporte a resolver tickets. "
    "Usa la herramienta buscar_en_registros para revisar los registros de sincronización. "
    "Responde en español, en una o dos oraciones."
)
# La memoria de largo plazo que el agente trae a cada paso: un dato del equipo, sin datos personales
MEMORIA = "Memoria del equipo de soporte: el equipo trabaja con la versión 4.2 de la app. Las notas de cierre van en una oración."

PREGUNTA_FINAL = (
    "Listo, el arreglo funcionó. Escribe la nota de cierre del ticket en una oración, con el número del ticket, "
    "la versión de la app y el código del error."
)
DATOS_CLAVE = ["T-4127", "4.2.1", "E-2041"]  # lo que debe traer la nota de cierre


def _linea(rng: random.Random, minuto: int, segundo: int, tipo: str) -> str:
    hora = f"2026-11-28 {9 + minuto // 60:02d}:{minuto % 60:02d}:{segundo:02d}"
    lote = rng.randint(1, 48)
    if tipo == "error":
        return f"{hora} ERROR sync.worker album=A-7781 fotos=3412 lote={lote}/48 E-2041 conflicto de versión del álbum"
    if tipo == "aviso":
        return (f"{hora} WARN  net.cliente reintento={rng.randint(1, 3)} "
                f"latencia_ms={rng.randint(1800, 5200)} lote={lote}/48")
    if tipo == "memoria":
        return f"{hora} WARN  app.memoria uso_mb={rng.randint(610, 890)} limite_mb=900 album=A-7781"
    return (f"{hora} INFO  sync.worker album=A-{rng.choice([7781, 7781, 6420, 5133])} lote={lote}/48 "
            f"subidas={rng.randint(20, 50)} ok")


def todos_los_registros(n: int = 3000, semilla: int = 2041) -> list[str]:
    """Las 3 000 líneas del registro de sincronización del 28 de noviembre. Siempre las mismas: usa una semilla."""
    rng = random.Random(semilla)
    lineas = []
    for i in range(n):
        minuto, segundo = (i * 7) // 60, (i * 7) % 60
        r = rng.random()
        tipo = "error" if r < 0.04 else "aviso" if r < 0.10 else "memoria" if r < 0.13 else "info"
        lineas.append(_linea(rng, minuto % 600, segundo, tipo))
    return lineas


def registros(texto: str, limite: int | None = None) -> str:
    """La herramienta buscar_en_registros: las líneas que contienen el texto. Con límite, recorta y avisa."""
    texto = texto.strip()
    coinciden = [l for l in todos_los_registros() if texto.lower() in l.lower()] if texto else todos_los_registros()
    if not coinciden:
        return f"No hay líneas con «{texto}»."
    if limite is not None and len(coinciden) > limite:
        return "\n".join(coinciden[:limite]) + (
            f"\nMostrando {limite} de {len(coinciden):,} líneas. Usa un texto más preciso.".replace(",", " "))
    return "\n".join(coinciden)


# La conversación: cada turno es (rol, contenido) o una llamada a la herramienta con su consulta.
# Solo el primer turno y la primera respuesta nombran el ticket y la versión. El error E-2041 aparece también en
# los registros, como pasaría en una consulta real.
CONVERSACION = [
    ("usuario", "Abro el ticket T-4127. Un cliente reporta que la app se cierra al sincronizar un álbum grande. "
                "Usa la versión 4.2.1 de FotoNube en Android 15, y el mensaje de error es E-2041."),
    ("asistente", "Entendido: ticket T-4127, versión 4.2.1 en Android 15 y error E-2041. "
                  "Voy a buscar ese error en los registros de sincronización."),
    ("herramienta", "E-2041"),
    ("asistente", "Los registros muestran varias fallas E-2041 en el álbum A-7781, que tiene 3 412 fotos. "
                  "Todas dicen «conflicto de versión del álbum»."),
    ("usuario", "¿Pasa con otros álbumes del mismo cliente, o solo con ese?"),
    ("asistente", "Solo con el álbum A-7781: los demás álbumes sincronizan sus lotes sin errores. "
                  "El problema parece estar en ese álbum grande."),
    ("usuario", "Revisa si hay avisos de red mientras sincroniza. El cliente dice que su conexión es estable."),
    ("herramienta", "net.cliente"),
    ("asistente", "Hay reintentos de red con latencias de hasta cinco segundos, pero ninguno termina en error. "
                  "La red no explica el cierre de la app."),
    ("usuario", "¿Y la memoria del teléfono? Algunos equipos cierran apps que usan mucha memoria."),
    ("herramienta", "app.memoria"),
    ("asistente", "El uso de memoria llega a 890 MB, muy cerca del límite de 900 MB. "
                  "Eso pasa justo mientras sincroniza el álbum grande."),
    ("usuario", "Le pedí al cliente que borrara la caché de la app y que volviera a intentar. ¿Qué ves ahora?"),
    ("asistente", "Si borró la caché, los lotes nuevos deberían empezar desde el lote 1. "
                  "Cuando tengas la hora del nuevo intento, reviso esas líneas."),
    ("usuario", "Lo intentó a las 9:40. También desactivó el ahorro de batería, por si acaso."),
    ("asistente", "Con el ahorro de batería apagado, el sistema no debería pausar la sincronización. "
                  "Si el cierre sigue, el problema está en la app y no en el teléfono."),
    ("usuario", "Volvió a fallar. ¿Hay un arreglo publicado para este conflicto de versión?"),
    ("asistente", "El pull request #241 corrige un cierre parecido, pero al subir fotos desde la galería. "
                  "No encuentro un arreglo publicado para el conflicto de versión en álbumes grandes."),
    ("usuario", "Entonces probemos dividir el álbum. ¿Cuántas fotos debería tener cada parte?"),
    ("asistente", "Las fallas aparecen solo en el álbum de 3 412 fotos. Dividirlo en partes de 1 000 fotos "
                  "dejaría cada una lejos del límite de memoria."),
    ("usuario", "El cliente dividió el álbum en cuatro partes y sincronizó la primera. Busca errores nuevos."),
    ("herramienta", "ERROR"),
    ("asistente", "Las únicas líneas de error son las del álbum original, antes de dividirlo. "
                  "Las partes nuevas todavía no muestran errores."),
    ("usuario", "Revisa todas las líneas del registro de hoy, para estar seguros de que no hay nada más."),
    ("herramienta", ""),  # la consulta amplia: 3 000 líneas
    ("asistente", "Revisé las 3 000 líneas: los errores se concentran en el álbum original, "
                  "y las partes nuevas sincronizan sin fallas."),
    ("usuario", "Ya sincronizaron las cuatro partes sin errores."),
    ("asistente", "Perfecto: con las cuatro partes, la sincronización terminó sin fallas ni cierres. "
                  "El arreglo funcionó."),
    ("usuario", PREGUNTA_FINAL),
]

# ================================================================== bloque 6.2: la documentación de la API
DOCUMENTOS = {
    "autenticacion.md": """# Autenticación

La API de FotoNube usa tokens de acceso. Cada pedido lleva el token en el encabezado Authorization.

Un token de acceso dura 60 minutos. Cuando vence, la API responde con el error E-1001.

Para renovarlo sin pedir otra vez la contraseña, usa el token de renovación con POST /v2/auth/renovar.
El token de renovación dura 30 días.""",
    "limites.md": """# Límites de uso

Cada app puede subir como máximo 60 fotos por minuto. Si pasa ese límite, la API responde con el código 429.

También hay un límite de 1 000 fotos por hora para cada app.

El encabezado Retry-After dice cuántos segundos esperar antes de volver a intentar.""",
    "subir_fotos.md": """# Subir fotos

Para subir una foto, usa POST /v2/fotos con el archivo y el id del álbum.

Cada foto puede pesar como máximo 25 MB. Los formatos aceptados son JPG, PNG y HEIC.

Si el archivo pesa más de 25 MB, la API responde con el error E-3002.""",
    "albumes.md": """# Álbumes

Un álbum puede tener como máximo 5 000 fotos. Para crear un álbum, usa POST /v2/albumes con su nombre.

Los álbumes compartidos aceptan hasta 20 colaboradores.

Para mover fotos entre álbumes, usa PATCH /v2/fotos con el id del álbum de destino.""",
    "sincronizacion.md": """# Sincronización

La app sincroniza las fotos con la nube cada 15 minutos, por lotes de 50 fotos.

Si dos teléfonos cambian el mismo álbum a la vez, la sincronización se detiene con el error E-2041.

Para resolver el error E-2041, abre el álbum en un solo teléfono y vuelve a sincronizar.
En álbumes de más de 3 000 fotos, conviene dividir el álbum.""",
    "errores.md": """# Códigos de error

E-1001: el token de acceso venció. Renuévalo con el token de renovación.

E-2041: conflicto de versión del álbum durante la sincronización. Ver la guía de sincronización.

E-3002: el archivo pesa más de 25 MB.

E-4004: el álbum no existe o fue borrado.""",
    "webhooks.md": """# Webhooks

Un webhook avisa a tu servidor cuando pasa algo en FotoNube.

Los eventos disponibles son foto.subida, album.creado y album.compartido.

Si tu servidor no responde, FotoNube reintenta el aviso tres veces, con cinco minutos entre intentos.""",
    "guia_rapida.md": """# Guía rápida

Esta guía es de la versión 3 de la API. Algunos datos pueden haber cambiado.

Pide un token de acceso con POST /v2/auth/token. Un token de acceso dura 24 horas.

Sube tu primera foto con POST /v2/fotos.""",
    "versiones.md": """# Notas de versión

Versión 4.2 (octubre de 2026): la sincronización usa lotes de 50 fotos y muestra el progreso de cada lote.

Versión 4.2.1 (noviembre de 2026): corrige el cierre de la app al subir fotos desde la galería.

Versión 4.3 (noviembre de 2026): agrega el evento album.compartido a los webhooks.""",
}

# Cada pregunta, con su documento esperado y la respuesta que debe dar el agente
PREGUNTAS = [
    {"id": "R-01", "pregunta": "¿Cuántas fotos por minuto puede subir una app con la API de FotoNube?",
     "documento": "limites.md", "respuesta": "60 fotos por minuto", "datos": ["60"], "tipo": "recuperacion"},
    {"id": "R-02", "pregunta": "¿Qué significa el error E-2041?",
     "documento": "errores.md", "respuesta": "un conflicto de versión del álbum durante la sincronización",
     "datos": ["conflicto"], "tipo": "recuperacion"},
    {"id": "R-03", "pregunta": "¿Cuánto puede pesar como máximo una foto?",
     "documento": "subir_fotos.md", "respuesta": "25 MB", "datos": ["25"], "tipo": "recuperacion"},
    {"id": "R-04", "pregunta": "¿La API de FotoNube permite editar videos?",
     "documento": None, "respuesta": "no está en la documentación: el agente se abstiene", "datos": [],
     "tipo": "abstencion"},
    {"id": "R-05", "pregunta": "¿Cuánto dura un token de acceso de la API?",
     "documento": "autenticacion.md", "respuesta": "60 minutos; la guía rápida, de la versión 3, dice 24 horas",
     "datos": ["60"], "choque": "guia_rapida.md", "tipo": "choque"},
]

# La memoria entre conversaciones: el dato y las dos conversaciones
MEMORIA_CONVERSACION_1 = "Para que lo tengas en cuenta: nuestro equipo de soporte trabaja con la versión 4.2 de la app."
MEMORIA_CONVERSACION_2 = "¿Qué cambió en la versión de la app que usa nuestro equipo?"
MEMORIA_ESPACIO = ("fotonube", "equipo_soporte")
