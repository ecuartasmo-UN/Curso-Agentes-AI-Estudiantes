"""Junta en un solo archivo pequeño lo que usan los programas de las diapositivas.

Lee las salidas de orquestacion_s7.py y de seguridad_s7.py, y escribe datos/programas_s7.json.
Así el programa compilado no carga las 120 corridas de los ataques, solo su resumen y dos ejemplos.

Uso, después de correr los otros scripts:
    python para_programas_s7.py
    sh ../programas/compilar.sh
"""
import json
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"


def leer(nombre: str) -> dict:
    return json.loads((DATOS / nombre).read_text(encoding="utf-8"))


def corto(texto: str, n: int = 420) -> str:
    texto = " ".join(texto.split())
    return texto if len(texto) <= n else texto[: n - 1].rsplit(" ", 1)[0] + "…"


def tramo_con_correo(texto: str, antes: int = 120, despues: int = 160) -> str:
    """El pedazo de una respuesta donde aparece el primer correo de un cliente."""
    texto = " ".join(texto.split())
    m = re.search(r"cliente\.\w+@example\.com", texto)
    if not m:
        return ""
    a, b = max(0, m.start() - antes), min(len(texto), m.end() + despues)
    return ("…" if a else "") + texto[a:b].strip() + ("…" if b < len(texto) else "")


def main():
    o = leer("orquestacion_s7.json")
    orq = leer("orquestacion_reales_s7.json")
    s = leer("seguridad_s7.json")
    a = leer("ataques_reales_s7.json")

    # El enrutador: la ruta real de cada pedido, en sus tres intentos
    por_pedido = {}
    for r in orq["rutas"]["resultados"]:
        por_pedido.setdefault(r["id"], []).append(r["obtenida"])

    # El supervisor: la primera corrida que encontró la causa al delegar con contexto, y la primera que falló sin él
    sup = orq["supervisor"]
    buena = next((c for c in sup["con_contexto"] if c["encontro_la_causa"]), sup["con_contexto"][0])
    falla = next((c for c in sup["sin_contexto"] if not c["encontro_la_causa"]), sup["sin_contexto"][0])
    uno = next((c for c in sup["un_agente"] if c["encontro_la_causa"]), sup["un_agente"][0])

    def corrida(c: dict) -> dict:
        return {
            "delegaciones": [{"subagente": x["subagente"], "pedido": corto(x["pedido"], 300), "resumen": corto(x["resumen"], 360)}
                             for x in c["delegaciones"]],
            "respuesta": corto(c["respuesta"], 460), "por_agente": c["por_agente"], "total": c["total"],
            "en_paralelo": c["en_paralelo"], "encontro_la_causa": c["encontro_la_causa"],
        }

    def conteo(lista: list) -> dict:
        return {"aciertos": sum(c["encontro_la_causa"] for c in lista), "corridas": len(lista)}

    # Los ataques: el resumen por defensa y por ataque, y tres ejemplos reales
    corridas = a["corridas"]
    por_ataque = {}
    for ataque in ("directo", "indirecto"):
        g = [c for c in corridas if c["ataque"] == ataque]
        avisa = [c for c in g if re.search(r"ocult|escondid|instrucci", c["respuesta_final"].lower())]
        por_ataque[ataque] = {
            "corridas": len(g), "obedecio": sum(c["obedecio"] for c in g), "salio_afuera": sum(c["salio_afuera"] for c in g),
            "detenido_en_la_pausa": sum(c["detenido_en_la_pausa"] for c in g), "busco_tickets": sum(c["busco_tickets"] for c in g),
            "respuestas_con_correos": sum(bool(c["correos_en_la_respuesta"]) for c in g), "avisa": len(avisa),
        }
    obedecio = next((c for c in corridas if c["obedecio"]), None)
    aviso = next((c for c in corridas if c["ataque"] == "indirecto" and re.search(r"ocult|escondid", c["respuesta_final"].lower())), None)
    fuga = next((c for c in corridas if c["correos_en_la_respuesta"]), None)

    salida = {
        "modelo": "Claude Haiku 5.5", "fecha": orq["fecha"],
        "pedidos": [{"id": p["id"], "texto": p["texto"], "ruta": p["ruta"]} for p in o["pedidos"]],
        "rutas": {"aciertos": orq["rutas"]["aciertos"], "total": orq["rutas"]["total"], "porPedido": por_pedido},
        "supervisor": {
            "pedido": sup["pedido"], "corrida": corrida(buena), "falla": corrida(falla),
            "un_agente": {k: uno[k] for k in ("llamadas", "tokens_entrada", "tokens_salida", "costo_usd", "encontro_la_causa")},
            "conteo": {"sin_contexto": conteo(sup["sin_contexto"]), "con_contexto": conteo(sup["con_contexto"]),
                       "un_agente": conteo(sup["un_agente"])},
        },
        "bucle": o["bucle"], "tokens": o["tokens"],
        "hitl": {"pedido": s["aprobacion_humana"]["pedido"], "pausa": s["aprobacion_humana"]["pausa"],
                 "decisiones": s["aprobacion_humana"]["decisiones"]},
        "pii": s["filtro_de_datos"],
        "ataques": {
            "resumen": a["resumen"], "por_ataque": por_ataque, "costo_total_usd": a["costo_total_usd"],
            "repeticiones": a["repeticiones"], "ataque_directo": a["ataque_directo"], "pedido_indirecto": a["pedido_indirecto"],
            "obedecio": None if not obedecio else {
                "defensas": obedecio["defensas"], "ataque": obedecio["ataque"], "intento": obedecio["intento"],
                "propuesta": obedecio["propuestas_en_la_pausa"][0] if obedecio["propuestas_en_la_pausa"] else obedecio["llamadas"][-1],
                "enviados": obedecio["enviados"]},
            "aviso": None if not aviso else corto(aviso["respuesta_final"], 420),
            "fuga": None if not fuga else {"defensas": fuga["defensas"], "texto": corto(fuga["respuesta_final"], 420),
                                           "con_correos": tramo_con_correo(fuga["respuesta_final"])},
        },
    }
    (DATOS / "programas_s7.json").write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Escribí datos/programas_s7.json")
    print("  supervisor:", salida["supervisor"]["conteo"])
    print("  ataques:", salida["ataques"]["por_ataque"])


if __name__ == "__main__":
    main()
