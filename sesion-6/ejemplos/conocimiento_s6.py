"""Los datos del bloque 6.2: buscar en documentos propios, citar la fuente y recordar entre conversaciones.

FotoNube es una app de fotos ficticia del curso. Su documentación y su equipo de soporte también son ficticios.

Qué produce:
- datos/conocimiento_s6.json, sin clave:
  - los fragmentos de la documentación: cada párrafo de cada documento, con su documento;
  - la búsqueda BM25 de cada pregunta, con k = 1, 3 y 5. BM25 es una búsqueda por palabras: corre en este
    computador, sin embeddings y sin clave. Ver Robertson y Zaragoza (2009);
  - los tokens de pasar toda la documentación frente a pasar k fragmentos, y su costo con los precios del Anexo G.1.
- datos/conocimiento_reales_s6.json, con --en-vivo y la clave del curso:
  - las respuestas reales de Claude Haiku 5.5, con su cita, a las cinco preguntas;
  - la memoria entre conversaciones: el dato que guarda la conversación 1 y lo que hace la conversación 2;
  - el conteo de Anthropic de los dos contextos de la cuenta de costo (count_tokens, que no cobra).
  Cada respuesta guarda su modelo, su fecha, sus tokens y su costo.

La clave se carga desde el archivo .env del curso con python-dotenv y nunca se imprime.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22, langchain-anthropic 1.7.10):
    python conocimiento_s6.py            # sin clave: fragmentos, búsquedas y costos
    python conocimiento_s6.py --en-vivo  # además, las respuestas reales y la memoria
"""
import argparse
import json
import math
import re
import time
import unicodedata
from collections import Counter
from datetime import date, datetime
from pathlib import Path

import tiktoken
from langchain.agents import create_agent
from langchain.tools import ToolRuntime, tool
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.store.memory import InMemoryStore

import datos_fotonube_s6 as d

AQUI = Path(__file__).resolve().parent
RAIZ_CURSO = AQUI.parent.parent
SALIDA = AQUI / "datos" / "conocimiento_s6.json"
SALIDA_REAL = AQUI / "datos" / "conocimiento_reales_s6.json"
ENC = tiktoken.get_encoding("o200k_base")
MODELO = "claude-haiku-5-5"
PARAMETROS = {"max_tokens": 512, "timeout": 60, "max_retries": 2, "thinking": {"type": "disabled"}}
PRECIOS = {"entrada": 0.10, "salida": 0.50, "entrada_larga": 0.50, "salida_larga": 2.50, "umbral": 100_000}
K = 3  # cuántos fragmentos trae la búsqueda

INSTRUCCIONES_RAG = (
    "Eres el asistente de soporte de FotoNube, una app de fotos. Responde con la documentación de su API: "
    "usa la herramienta buscar_documentos. Cita el documento de cada dato entre corchetes, como [limites.md]. "
    "Si la documentación no trae el dato, di que no lo sabes. Si dos documentos se contradicen, dilo. "
    "Responde en español, en una o dos oraciones."
)
INSTRUCCIONES_MEMORIA = (
    "Eres el asistente de soporte de FotoNube, una app de fotos. Si el equipo te cuenta un dato de su trabajo, "
    "guárdalo con guardar_en_memoria. Al empezar, lee la memoria con leer_memoria si la pregunta la necesita. "
    "Responde con la documentación de la API: usa buscar_documentos y cita el documento entre corchetes. "
    "Nunca guardes datos personales. Responde en español, en una o dos oraciones."
)

PALABRAS_VACIAS = set("""a al algo como con cual cuales cuando cuanto cuantas cuantos de del desde donde el ella en entre
es esa ese eso esta este esto hay la las lo los mas me mi muy no nos o para pero por puede pueden que se sea si sin
sobre son su sus te tiene tu un una unas uno unos y ya""".split())


def tokens(texto: str) -> int:
    return len(ENC.encode(texto))


def costo(entrada: int, salida: int = 0) -> float:
    larga = entrada > PRECIOS["umbral"]
    pe, ps = (PRECIOS["entrada_larga"], PRECIOS["salida_larga"]) if larga else (PRECIOS["entrada"], PRECIOS["salida"])
    return (entrada * pe + salida * ps) / 1_000_000


# ------------------------------------------------------------------ el índice: fragmentos y BM25
def fragmentos() -> list[dict]:
    """Cada párrafo de cada documento es un fragmento. El título del documento no es un fragmento."""
    salida = []
    for nombre, texto in d.DOCUMENTOS.items():
        parrafos = [p.strip() for p in texto.split("\n\n") if p.strip() and not p.strip().startswith("#")]
        for i, p in enumerate(parrafos, 1):
            salida.append({"id": f"{nombre}#{i}", "documento": nombre, "texto": p.replace("\n", " ")})
    return salida


def palabras(texto: str) -> list[str]:
    sin_tildes = "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if unicodedata.category(c) != "Mn")
    return [p for p in re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)?", sin_tildes) if p not in PALABRAS_VACIAS]


class BM25:
    """Okapi BM25 (Robertson y Zaragoza, 2009), con k1 = 1.5 y b = 0.75. Puntúa cada fragmento por sus palabras."""

    def __init__(self, docs: list[dict], k1: float = 1.5, b: float = 0.75):
        self.docs, self.k1, self.b = docs, k1, b
        self.tf = [Counter(palabras(x["texto"])) for x in docs]
        self.largo = [sum(t.values()) for t in self.tf]
        self.promedio = sum(self.largo) / len(self.largo)
        n = len(docs)
        df = Counter(p for t in self.tf for p in t)
        self.idf = {p: math.log((n - f + 0.5) / (f + 0.5) + 1) for p, f in df.items()}

    def buscar(self, consulta: str, k: int = K) -> list[dict]:
        q = palabras(consulta)
        puntajes = []
        for i, tf in enumerate(self.tf):
            s = 0.0
            for p in q:
                if p in tf:
                    f = tf[p]
                    s += self.idf[p] * f * (self.k1 + 1) / (f + self.k1 * (1 - self.b + self.b * self.largo[i] / self.promedio))
            puntajes.append(s)
        orden = sorted(range(len(self.docs)), key=lambda i: -puntajes[i])
        return [{**self.docs[i], "puntaje": round(puntajes[i], 3)} for i in orden[:k] if puntajes[i] > 0]


INDICE = BM25(fragmentos())


def formato(resultados: list[dict]) -> str:
    if not resultados:
        return "No encontré fragmentos sobre esa consulta."
    return "\n".join(f"[{r['documento']}] {r['texto']}" for r in resultados)


# ------------------------------------------------------------------ las llamadas reales
class Llamadas(BaseCallbackHandler):
    def __init__(self):
        self.llamadas = []

    def on_llm_end(self, response, **kwargs):
        for generaciones in response.generations:
            for g in generaciones:
                uso = getattr(getattr(g, "message", None), "usage_metadata", None)
                if uso:
                    self.llamadas.append({"entrada": uso["input_tokens"], "salida": uso["output_tokens"]})


def texto_final(m) -> str:
    return (m.content if isinstance(m.content, str) else
            " ".join(b.get("text", "") for b in m.content if isinstance(b, dict))).strip()


def herramienta_de_busqueda():
    @tool
    def buscar_documentos(consulta: str) -> str:
        """Busca en la documentación de la API de FotoNube. Devuelve los fragmentos más parecidos a la consulta,
        cada uno con el nombre de su documento entre corchetes."""
        return formato(INDICE.buscar(consulta, K))

    return buscar_documentos


def evaluar(pregunta: dict, respuesta: str, recuperados: list[str]) -> dict:
    citados = sorted(set(re.findall(r"\[([a-z_]+\.md)\]", respuesta)))
    tipo = pregunta["tipo"]
    if tipo == "abstencion":
        abstiene = bool(re.search(r"no (lo )?s[eé]|no (encuentro|encontr[eé]|aparece|est[aá]|trae|tengo|menciona)",
                                  respuesta.lower()))
        return {"citados": citados, "recupera": None, "dato": None, "cita": None, "abstiene": abstiene}
    recupera = pregunta["documento"] in recuperados
    dato = all(x in respuesta for x in pregunta["datos"])
    cita = pregunta["documento"] in citados
    salida = {"citados": citados, "recupera": recupera, "dato": dato, "cita": cita}
    if tipo == "choque":
        salida["senala_choque"] = pregunta["choque"] in citados or "24" in respuesta
    return salida


def respuestas_con_cita(modelo_id: str) -> list[dict]:
    from langchain.chat_models import init_chat_model

    salida = []
    for p in d.PREGUNTAS:
        anotador = Llamadas()
        modelo = init_chat_model(f"anthropic:{modelo_id}", callbacks=[anotador], **PARAMETROS)
        agente = create_agent(modelo, tools=[herramienta_de_busqueda()], system_prompt=INSTRUCCIONES_RAG)
        inicio = time.time()
        estado = agente.invoke({"messages": [HumanMessage(p["pregunta"])]})
        consultas = [c["args"].get("consulta") for m in estado["messages"] if isinstance(m, AIMessage)
                     for c in (m.tool_calls or [])]
        fragmentos_vistos = [m.content for m in estado["messages"] if isinstance(m, ToolMessage)]
        recuperados = sorted(set(re.findall(r"\[([a-z_]+\.md)\]", "\n".join(fragmentos_vistos))))
        respuesta = texto_final(estado["messages"][-1])
        salida.append({
            **p, "consultas": consultas, "fragmentos": fragmentos_vistos, "recuperados": recuperados,
            "respuesta": respuesta, "evaluacion": evaluar(p, respuesta, recuperados),
            "llamadas": anotador.llamadas, "latencia_s": round(time.time() - inicio, 2),
            "costo_usd": round(sum(costo(c["entrada"], c["salida"]) for c in anotador.llamadas), 6),
        })
        print(f"  {p['id']}: {respuesta[:120]} · {salida[-1]['evaluacion']}")
    return salida


def memoria_entre_conversaciones(modelo_id: str) -> dict:
    """Dos conversaciones con distinto thread_id. La memoria de largo plazo vive en el store, en un espacio."""
    from langchain.chat_models import init_chat_model

    @tool
    def guardar_en_memoria(clave: str, valor: str, runtime: ToolRuntime) -> str:
        """Guarda un dato del trabajo del equipo de soporte, para usarlo en otras conversaciones.
        Nunca guardes datos personales."""
        runtime.store.put(d.MEMORIA_ESPACIO, clave, {"valor": valor})
        return f"Guardado en la memoria: {clave} = {valor}."

    @tool
    def leer_memoria(runtime: ToolRuntime) -> str:
        """Lee los datos guardados del equipo de soporte."""
        datos = runtime.store.search(d.MEMORIA_ESPACIO)
        return "\n".join(f"{x.key}: {x.value['valor']}" for x in datos) or "La memoria está vacía."

    anotador = Llamadas()
    modelo = init_chat_model(f"anthropic:{modelo_id}", callbacks=[anotador], **PARAMETROS)
    store, memoria_corta = InMemoryStore(), InMemorySaver()
    agente = create_agent(modelo, tools=[herramienta_de_busqueda(), guardar_en_memoria, leer_memoria],
                          system_prompt=INSTRUCCIONES_MEMORIA, checkpointer=memoria_corta, store=store)
    conversaciones = []
    for hilo, texto in (("conversacion-1", d.MEMORIA_CONVERSACION_1), ("conversacion-2", d.MEMORIA_CONVERSACION_2)):
        antes = len(anotador.llamadas)
        estado = agente.invoke({"messages": [HumanMessage(texto)]}, config={"configurable": {"thread_id": hilo}})
        pasos = []
        for m in estado["messages"]:
            if isinstance(m, AIMessage):
                for c in m.tool_calls or []:
                    pasos.append({"herramienta": c["name"], "argumentos": c["args"]})
            elif isinstance(m, ToolMessage):
                pasos[-1]["resultado"] = m.content if pasos else m.content
        conversaciones.append({
            "thread_id": hilo, "usuario": texto, "pasos": pasos, "respuesta": texto_final(estado["messages"][-1]),
            "mensajes_en_el_hilo": len(estado["messages"]),
            "store": [{"espacio": list(x.namespace), "clave": x.key, "valor": x.value}
                      for x in store.search(d.MEMORIA_ESPACIO)],
            "llamadas": anotador.llamadas[antes:],
        })
        print(f"  {hilo}: {[p['herramienta'] for p in pasos]} · {conversaciones[-1]['respuesta'][:120]}")
    return {"conversaciones": conversaciones,
            "costo_usd": round(sum(costo(c["entrada"], c["salida"]) for c in anotador.llamadas), 6)}


def conteo_anthropic(modelo_id: str) -> dict:
    """Los tokens de los dos contextos de la cuenta de costo, contados por Anthropic: no cobra."""
    from langchain.chat_models import init_chat_model

    contador = init_chat_model(f"anthropic:{modelo_id}", **PARAMETROS)
    pregunta = d.PREGUNTAS[0]["pregunta"]
    todo = "\n\n".join(d.DOCUMENTOS.values())
    k3 = formato(INDICE.buscar(pregunta, K))
    salida = {}
    for nombre, contexto in (("toda_la_documentacion", todo), ("k3_fragmentos", k3)):
        try:
            salida[nombre] = contador.get_num_tokens_from_messages(
                [SystemMessage(INSTRUCCIONES_RAG), HumanMessage(f"Documentación:\n{contexto}\n\nPregunta: {pregunta}")])
        except Exception as e:
            salida[nombre] = f"no disponible: {type(e).__name__}"
    return salida


# ------------------------------------------------------------------ sin clave: búsquedas y costos
def busquedas() -> list[dict]:
    salida = []
    for p in d.PREGUNTAS:
        fila = {"id": p["id"], "pregunta": p["pregunta"], "documento": p["documento"]}
        for k in (1, 3, 5):
            r = INDICE.buscar(p["pregunta"], k)
            fila[f"k{k}"] = [{"id": x["id"], "documento": x["documento"], "puntaje": x["puntaje"],
                              "texto": x["texto"]} for x in r]
            fila[f"tokens_k{k}"] = tokens(formato(r))
        fila["esperado_en_k3"] = p["documento"] in [x["documento"] for x in fila["k3"]] if p["documento"] else None
        salida.append(fila)
    return salida


def cuenta_de_costo() -> dict:
    """Pasar toda la documentación en cada llamada frente a pasar k fragmentos. Con los precios del Anexo G.1."""
    todo = sum(tokens(t) for t in d.DOCUMENTOS.values())
    promedio_doc = todo / len(d.DOCUMENTOS)
    k3 = sum(tokens(formato(INDICE.buscar(p["pregunta"], K))) for p in d.PREGUNTAS) / len(d.PREGUNTAS)
    sistema = tokens(INSTRUCCIONES_RAG)
    filas = []
    for n_docs in (9, 300, 3000):  # la documentación real, y dos tamaños calculados con el promedio de estos documentos
        largo = round(promedio_doc * n_docs)
        filas.append({
            "documentos": n_docs, "real": n_docs == 9,
            "tokens_contexto_largo": sistema + largo, "tokens_rag": sistema + round(k3),
            "usd_por_mil_llamadas_largo": round(1000 * costo(sistema + largo, 80), 4),
            "usd_por_mil_llamadas_rag": round(1000 * costo(sistema + round(k3), 80), 4),
        })
    return {"tokens_documentacion": todo, "promedio_por_documento": round(promedio_doc, 1),
            "promedio_k3": round(k3, 1), "salida_supuesta": 80, "filas": filas}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--en-vivo", action="store_true", help="llama a Claude Haiku 5.5 con la clave del curso")
    args = parser.parse_args()
    resultado = {
        "generado": datetime.now().isoformat(timespec="seconds"),
        "tokenizer": "tiktoken 0.14.0, o200k_base",
        "busqueda": "BM25 (Okapi), k1 = 1.5 y b = 0.75, sobre las palabras sin tildes ni palabras vacías",
        "k": K, "precios": PRECIOS,
        "instrucciones_rag": INSTRUCCIONES_RAG, "instrucciones_memoria": INSTRUCCIONES_MEMORIA,
        "documentos": {n: {"texto": t, "tokens": tokens(t)} for n, t in d.DOCUMENTOS.items()},
        "fragmentos": len(INDICE.docs),
        "preguntas": d.PREGUNTAS,
        "busquedas": busquedas(),
        "costo": cuenta_de_costo(),
        "memoria": {"espacio": list(d.MEMORIA_ESPACIO), "conversacion_1": d.MEMORIA_CONVERSACION_1,
                    "conversacion_2": d.MEMORIA_CONVERSACION_2},
    }
    if args.en_vivo or SALIDA_REAL.exists():
        resultado["busquedas_del_agente"] = None  # se llena abajo, con las consultas reales del agente
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(resultado, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Escrito: {SALIDA.name} · {resultado['fragmentos']} fragmentos · "
          f"esperado en k=3: {[b['esperado_en_k3'] for b in resultado['busquedas']]}")
    if args.en_vivo:
        from dotenv import load_dotenv
        import os
        load_dotenv(RAIZ_CURSO / ".env")
        if not os.environ.get("ANTHROPIC_API_KEY"):
            raise SystemExit("No encontré ANTHROPIC_API_KEY en el .env del curso.")
        reales = {"modelo": MODELO, "fecha": date.today().isoformat(), "modo": "en vivo", "parametros": PARAMETROS,
                  "respuestas": respuestas_con_cita(MODELO), "memoria": memoria_entre_conversaciones(MODELO),
                  "conteo_anthropic_costo": conteo_anthropic(MODELO)}
        reales["costo_total_usd"] = round(sum(r["costo_usd"] for r in reales["respuestas"])
                                          + reales["memoria"]["costo_usd"], 6)
        SALIDA_REAL.write_text(json.dumps(reales, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"Escrito: {SALIDA_REAL.name} · USD {reales['costo_total_usd']}")
    if SALIDA_REAL.exists():
        # La misma búsqueda BM25 con las consultas que escribió el agente: es lo que recibió la herramienta.
        reales = json.loads(SALIDA_REAL.read_text(encoding="utf-8"))
        resultado["busquedas_del_agente"] = [
            {"id": r["id"], "consulta": c, "k3": [{"id": x["id"], "documento": x["documento"], "puntaje": x["puntaje"],
                                                    "texto": x["texto"]} for x in INDICE.buscar(c, K)]}
            for r in reales["respuestas"] for c in r["consultas"][:1]
        ]
        SALIDA.write_text(json.dumps(resultado, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
