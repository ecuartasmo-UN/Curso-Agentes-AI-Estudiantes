"""Las cuentas del bloque 4.1 y del bloque 4.2. No llaman a ningún modelo: son aritmética.

Qué produce (en datos/cuentas_s4.json):
- la curva de p elevado a n: si cada paso acierta con probabilidad p, n pasos seguidos aciertan con p^n.
  Supone pasos independientes: un agente real puede corregir un error en el paso siguiente;
- lo que cuesta un bucle: cada vuelta reenvía toda la traza. Usa los tokens de la traza en bucle de
  datos/agente_s4.json (contados con o200k_base) y los precios de Claude Haiku 5.5 del Anexo G.1;
- el mismo bucle a la escala del límite de create_agent (9 999 pasos, unas 5 000 llamadas al modelo).
  Por encima de 100 000 tokens de entrada, Claude Haiku 5.5 cobra la tarifa de contexto largo.

Uso:
    python cuentas_s4.py      # después de agente_s4.py
"""
import json
from pathlib import Path

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"
PRECIO = {"entrada": 0.10, "salida": 0.50}          # USD por millón de tokens, hasta 100 000 tokens de entrada
PRECIO_LARGO = {"entrada": 0.50, "salida": 2.50}    # USD por millón de tokens, por encima de 100 000
UMBRAL_LARGO = 100_000


def curva_errores():
    curvas = {}
    for p in (0.99, 0.95, 0.90, 0.80):
        curvas[f"{p:.2f}"] = [round(p ** n, 4) for n in range(1, 21)]
    return curvas


def costo_llamada(entrada, salida):
    precio = PRECIO_LARGO if entrada > UMBRAL_LARGO else PRECIO
    return (entrada * precio["entrada"] + salida * precio["salida"]) / 1e6


def costo_bucle():
    agente = json.loads((DATOS / "agente_s4.json").read_text(encoding="utf-8"))
    llamadas = [m for m in agente["trazas"]["bucle"]["mensajes"] if m["tipo"] == "modelo" and m["nodo"] == "model"]
    base = llamadas[0]["tokens_entrada"]
    por_vuelta = llamadas[1]["tokens_entrada"] - llamadas[0]["tokens_entrada"]
    salida = llamadas[0]["tokens_salida"]

    def acumulado(vueltas):
        return sum(costo_llamada(base + por_vuelta * k, salida) for k in range(vueltas))

    hasta_20 = [{"vueltas": n, "tokens_entrada_ultima": base + por_vuelta * (n - 1), "costo_acumulado_usd": round(acumulado(n), 6)}
                for n in range(1, 21)]
    vueltas_limite = 9_999 // 2  # cada vuelta es un paso del modelo y uno de las herramientas
    return {
        "tokens_primera_llamada": base,
        "tokens_por_vuelta": por_vuelta,
        "tokens_salida_por_llamada": salida,
        "hasta_20": hasta_20,
        "limite_create_agent": {
            "pasos": 9_999,
            "vueltas": vueltas_limite,
            "tokens_entrada_ultima": base + por_vuelta * (vueltas_limite - 1),
            "costo_acumulado_usd": round(acumulado(vueltas_limite), 2),
            "vuelta_que_cruza_100k": next((k + 1 for k in range(vueltas_limite) if base + por_vuelta * k > UMBRAL_LARGO), None),
        },
        "supuestos": ("Cada vuelta suma los mismos tokens: una llamada repetida y su resultado. "
                      "Tokens contados con o200k_base. Precios de Claude Haiku 5.5, con tarifa de contexto largo "
                      "por encima de 100 000 tokens de entrada. Es una cuenta, no una corrida."),
    }


def main():
    datos = {"errores": curva_errores(), "bucle": costo_bucle(),
             "precios": {"hasta_100k": PRECIO, "por_encima_100k": PRECIO_LARGO}}
    (DATOS / "cuentas_s4.json").write_text(json.dumps(datos, ensure_ascii=False, indent=2), encoding="utf-8")
    b = datos["bucle"]
    print("p^n a 10 pasos:", {p: v[9] for p, v in datos["errores"].items()})
    print("p^n a 20 pasos:", {p: v[19] for p, v in datos["errores"].items()})
    print("bucle: primera llamada", b["tokens_primera_llamada"], "tokens; +", b["tokens_por_vuelta"], "por vuelta")
    print("costo a 1, 5 y 20 vueltas:", [b["hasta_20"][i]["costo_acumulado_usd"] for i in (0, 4, 19)])
    print("límite de create_agent:", b["limite_create_agent"])


if __name__ == "__main__":
    main()
