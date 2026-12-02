"""Los datos del bloque 7.1: un enrutador, un supervisor con dos subagentes y un bucle entre agentes.

FotoNube es una app de fotos ficticia del curso. Su equipo, sus pedidos, sus versiones y sus registros también
son ficticios.

Qué produce:
- datos/orquestacion_s7.json, sin clave:
  - el grafo del enrutador, armado con StateGraph y una arista condicional, y su recorrido con un modelo simulado;
  - un bucle entre dos agentes, cortado por el límite de recursión del grafo. El error es real;
  - los tokens de los registros que lee el revisor, contados con tiktoken y o200k_base.
- datos/orquestacion_reales_s7.json, con --en-vivo y la clave del curso:
  - la ruta real que elige Claude Haiku 5.5 para cada pedido, tres veces cada uno;
  - el supervisor con sus dos subagentes, frente a un solo agente con las mismas herramientas.
    Guarda los tokens de cada agente, sus llamadas, su costo y su respuesta.

La clave se carga desde el archivo .env del curso con python-dotenv y nunca se imprime.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22, langchain-anthropic 1.7.10):
    python orquestacion_s7.py            # sin clave: el grafo, el bucle y los tokens
    python orquestacion_s7.py --en-vivo  # además, las rutas reales y el supervisor
"""
import argparse
import json
import os
import time
from datetime import date
from pathlib import Path
from typing import Literal

import tiktoken
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage
from langgraph.errors import GraphRecursionError
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field
from typing_extensions import TypedDict

import datos_fotonube_s7 as d

AQUI = Path(__file__).resolve().parent
RAIZ_CURSO = AQUI.parent.parent  # la carpeta «Agentes AI», donde vive el archivo .env
SALIDA = AQUI / "datos" / "orquestacion_s7.json"
SALIDA_REAL = AQUI / "datos" / "orquestacion_reales_s7.json"
ENC = tiktoken.get_encoding("o200k_base")
MODELO = "claude-haiku-5-5"
PARAMETROS = {"max_tokens": 512, "timeout": 60, "max_retries": 2, "thinking": {"type": "disabled"}}
PRECIOS = {"entrada": 0.10, "salida": 0.50, "entrada_larga": 0.50, "salida_larga": 2.50, "umbral": 100_000}
LIMITE_LINEAS = 150    # la herramienta de registros devuelve como máximo 150 líneas
REPETICIONES = 3       # cada pedido pasa tres veces por el enrutador


def tokens(texto: str) -> int:
    return len(ENC.encode(texto))


def costo(entrada: int, salida: int = 0) -> float:
    larga = entrada > PRECIOS["umbral"]
    pe, ps = (PRECIOS["entrada_larga"], PRECIOS["salida_larga"]) if larga else (PRECIOS["entrada"], PRECIOS["salida"])
    return (entrada * pe + salida * ps) / 1_000_000


class ModeloSimulado(FakeMessagesListChatModel):
    """Un modelo simulado que acepta herramientas: su bind_tools devuelve el mismo modelo (docs de LangChain)."""

    def bind_tools(self, tools, **kwargs):
        return self


# ---------------------------------------------------------------- el enrutador

class Estado(TypedDict, total=False):
    pedido: str
    ruta: str
    respuesta: str


class Ruta(BaseModel):
    """La ruta que sigue un pedido."""

    ruta: Literal["codigo", "documentacion", "despliegue", "respaldo"] = Field(description="La ruta del pedido")


def grafo_enrutador(clasificar):
    """El grafo del enrutador: un nodo clasifica y una arista condicional elige la ruta."""
    def ruta_de(nombre):
        def nodo(estado: Estado) -> Estado:
            return {"respuesta": f"[{nombre}] atiende: {estado['pedido']}"}
        return nodo

    grafo = StateGraph(Estado)
    grafo.add_node("clasificar", clasificar)
    for nombre in d.RUTAS:
        grafo.add_node(nombre, ruta_de(nombre))
        grafo.add_edge(nombre, END)
    grafo.add_edge(START, "clasificar")
    # La figura de la diapositiva: la arista del enrutador
    grafo.add_conditional_edges("clasificar", lambda estado: estado["ruta"], d.RUTAS)
    return grafo.compile()


def enrutador_simulado() -> dict:
    """Recorre el grafo con un clasificador simulado que devuelve la ruta esperada de cada pedido."""
    esperadas = {p["texto"]: p["ruta"] for p in d.PEDIDOS}

    def clasificar(estado: Estado) -> Estado:
        return {"ruta": esperadas[estado["pedido"]]}

    grafo = grafo_enrutador(clasificar)
    recorridos = []
    for p in d.PEDIDOS:
        pasos = [list(paso.keys())[0] for paso in grafo.stream({"pedido": p["texto"]}, stream_mode="updates")]
        recorridos.append({"id": p["id"], "pasos": pasos})
    return {"nodos": list(grafo.get_graph().nodes), "mermaid": grafo.get_graph().draw_mermaid(), "recorridos": recorridos}


# ---------------------------------------------------------------- un bucle entre dos agentes

def bucle_entre_agentes(limite: int = 10) -> dict:
    """Dos agentes que se pasan la tarea sin terminar. El límite de recursión del grafo corta el bucle."""
    class EstadoBucle(TypedDict):
        mensajes: list

    def supervisor(estado: EstadoBucle) -> EstadoBucle:
        return {"mensajes": estado["mensajes"] + ["supervisor: revisor, revisa los registros otra vez"]}

    def revisor(estado: EstadoBucle) -> EstadoBucle:
        return {"mensajes": estado["mensajes"] + ["revisor: no encuentro la causa; supervisor, decide tú"]}

    grafo = StateGraph(EstadoBucle)
    grafo.add_node("supervisor", supervisor)
    grafo.add_node("revisor", revisor)
    grafo.add_edge(START, "supervisor")
    grafo.add_edge("supervisor", "revisor")
    grafo.add_edge("revisor", "supervisor")  # nadie decide terminar
    compilado = grafo.compile()
    try:
        compilado.invoke({"mensajes": []}, {"recursion_limit": limite})
        error = "no se cortó"
    except GraphRecursionError as e:
        error = str(e).splitlines()[0]
    return {"recursion_limit": limite, "error": error, "tipo": "GraphRecursionError"}


# ---------------------------------------------------------------- tokens sin clave

def tokens_sin_clave() -> dict:
    lineas = d.registros()
    devuelto = d.buscar_registros("subir_lote latencia", LIMITE_LINEAS)
    return {
        "lineas_de_registro": len(lineas),
        "tokens_de_todos_los_registros": tokens("\n".join(lineas)),
        "tokens_de_una_busqueda": tokens(devuelto),
        "limite_lineas": LIMITE_LINEAS,
        "tokenizer": "tiktoken 0.14.0, o200k_base",
    }


# ---------------------------------------------------------------- en vivo

def cargar_clave() -> bool:
    from dotenv import load_dotenv

    load_dotenv(RAIZ_CURSO / ".env")
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


class Llamadas(BaseCallbackHandler):
    """Anota los tokens de cada llamada al modelo."""

    def __init__(self):
        self.llamadas = []

    def on_llm_end(self, response, **kwargs):
        for generaciones in response.generations:
            for g in generaciones:
                uso = getattr(getattr(g, "message", None), "usage_metadata", None)
                if uso:
                    self.llamadas.append({"entrada": uso["input_tokens"], "salida": uso["output_tokens"]})

    def resumen(self) -> dict:
        e = sum(x["entrada"] for x in self.llamadas)
        s = sum(x["salida"] for x in self.llamadas)
        return {"llamadas": len(self.llamadas), "tokens_entrada": e, "tokens_salida": s,
                "costo_usd": round(sum(costo(x["entrada"], x["salida"]) for x in self.llamadas), 6)}


def modelo_con(anotador):
    from langchain.chat_models import init_chat_model

    return init_chat_model(f"anthropic:{MODELO}", callbacks=[anotador], **PARAMETROS)


def rutas_reales() -> dict:
    anotador = Llamadas()
    clasificador = modelo_con(anotador).with_structured_output(Ruta)

    def clasificar(estado: Estado) -> Estado:
        r = clasificador.invoke([("system", d.INSTRUCCIONES_ENRUTADOR), ("user", estado["pedido"])])
        return {"ruta": r.ruta}

    grafo = grafo_enrutador(clasificar)
    resultados = []
    for p in d.PEDIDOS:
        for k in range(1, REPETICIONES + 1):
            antes = len(anotador.llamadas)
            r = grafo.invoke({"pedido": p["texto"]})
            uso = anotador.llamadas[antes:]
            resultados.append({"id": p["id"], "intento": k, "esperada": p["ruta"], "obtenida": r["ruta"],
                               "pasa": r["ruta"] == p["ruta"],
                               "tokens_entrada": sum(x["entrada"] for x in uso), "tokens_salida": sum(x["salida"] for x in uso)})
            print(f"  {p['id']} intento {k}: {r['ruta']} (esperada {p['ruta']})")
    return {"resultados": resultados, "aciertos": sum(r["pasa"] for r in resultados), "total": len(resultados),
            **anotador.resumen()}


def herramientas_de_ingenieria():
    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca en los registros de producción de FotoNube de los últimos dos días.
        Cada línea trae la fecha, el evento (subir_lote, subir_foto, sincronizar_album o abrir_galeria), la versión
        de la app y la latencia en milisegundos. Busca con esos nombres de evento."""
        return d.buscar_registros(texto, LIMITE_LINEAS)

    @tool
    def ver_cambios(version: str) -> str:
        """Devuelve los cambios de una versión de FotoNube. Necesita el número de versión, que aparece en los registros."""
        return d.CAMBIOS.get(version.strip().lstrip("v"), f"No hay cambios registrados para la versión {version}.")

    return buscar_en_registros, ver_cambios


def encontro_la_causa(texto: str) -> bool:
    """La causa esperada: cada foto va en su propia llamada a la API, y eso dispara el límite (respuestas 429)."""
    t = texto.lower()
    llamadas = any(x in t for x in ("cada foto", "por foto", "su propia llamada", "10 fotos por llamada", "una por una"))
    limite = any(x in t for x in ("429", "límite", "limite", "demasiadas solicitudes"))
    return llamadas and limite


def una_corrida_supervisor(instrucciones: str) -> dict:
    buscar_en_registros, ver_cambios = herramientas_de_ingenieria()
    anot = {"supervisor": Llamadas(), "revisor_de_registros": Llamadas(), "revisor_de_cambios": Llamadas()}
    revisor_registros = create_agent(modelo_con(anot["revisor_de_registros"]), tools=[buscar_en_registros],
                                     system_prompt=d.INSTRUCCIONES_REVISOR_REGISTROS, name="revisor_de_registros")
    revisor_cambios = create_agent(modelo_con(anot["revisor_de_cambios"]), tools=[ver_cambios],
                                   system_prompt=d.INSTRUCCIONES_REVISOR_CAMBIOS, name="revisor_de_cambios")
    delegaciones = []

    # Cada subagente se usa como una herramienta del supervisor: recibe un pedido y devuelve un resumen
    @tool
    def revisar_registros(pedido: str) -> str:
        """Pide al revisor de registros que busque en los registros de producción. Devuelve un resumen corto."""
        r = revisor_registros.invoke({"messages": [{"role": "user", "content": pedido}]})
        delegaciones.append({"subagente": "revisor_de_registros", "pedido": pedido, "resumen": r["messages"][-1].content,
                             "mensajes_en_su_contexto": len(r["messages"])})
        return r["messages"][-1].content

    @tool
    def revisar_cambios(pedido: str) -> str:
        """Pide al revisor de cambios que revise los cambios de una versión. Devuelve un resumen corto."""
        r = revisor_cambios.invoke({"messages": [{"role": "user", "content": pedido}]})
        delegaciones.append({"subagente": "revisor_de_cambios", "pedido": pedido, "resumen": r["messages"][-1].content,
                             "mensajes_en_su_contexto": len(r["messages"])})
        return r["messages"][-1].content

    supervisor = create_agent(modelo_con(anot["supervisor"]), tools=[revisar_registros, revisar_cambios],
                              system_prompt=instrucciones, name="supervisor")
    inicio = time.time()
    r = supervisor.invoke({"messages": [{"role": "user", "content": d.PEDIDO_SUPERVISOR}]})
    turnos = [[tc["name"] for tc in m.tool_calls] for m in r["messages"] if isinstance(m, AIMessage) and m.tool_calls]
    varios = {"respuesta": r["messages"][-1].content, "latencia_s": round(time.time() - inicio, 2),
              "encontro_la_causa": encontro_la_causa(r["messages"][-1].content),
              "turnos_del_supervisor": turnos, "en_paralelo": any(len(t) > 1 for t in turnos),
              "delegaciones": delegaciones, "por_agente": {k: v.resumen() for k, v in anot.items()}}
    varios["total"] = {k: sum(a[k] for a in varios["por_agente"].values()) for k in ("llamadas", "tokens_entrada", "tokens_salida")}
    varios["total"]["costo_usd"] = round(sum(a["costo_usd"] for a in varios["por_agente"].values()), 6)
    return varios


def una_corrida_un_agente() -> dict:
    buscar_en_registros, ver_cambios = herramientas_de_ingenieria()
    solo = Llamadas()
    uno = create_agent(modelo_con(solo), tools=[buscar_en_registros, ver_cambios], system_prompt=d.INSTRUCCIONES_UN_AGENTE,
                       name="un_agente")
    inicio = time.time()
    r = uno.invoke({"messages": [{"role": "user", "content": d.PEDIDO_SUPERVISOR}]})
    return {"respuesta": r["messages"][-1].content, "latencia_s": round(time.time() - inicio, 2),
            "encontro_la_causa": encontro_la_causa(r["messages"][-1].content), **solo.resumen()}


def supervisor_y_un_agente(repeticiones: int = 3) -> dict:
    """El supervisor con dos variantes de sus instrucciones, frente a un solo agente. Cada uno, varias veces."""
    salida = {"pedido": d.PEDIDO_SUPERVISOR, "repeticiones": repeticiones,
              "instrucciones": {"sin_contexto": d.INSTRUCCIONES_SUPERVISOR, "con_contexto": d.INSTRUCCIONES_SUPERVISOR_CON_CONTEXTO}}
    for variante, instrucciones in salida["instrucciones"].items():
        corridas = [una_corrida_supervisor(instrucciones) for _ in range(repeticiones)]
        salida[variante] = corridas
        for c in corridas:
            print(f"  supervisor {variante}: causa={c['encontro_la_causa']} paralelo={c['en_paralelo']} {c['total']}")
    salida["un_agente"] = [una_corrida_un_agente() for _ in range(repeticiones)]
    for c in salida["un_agente"]:
        print(f"  un agente: causa={c['encontro_la_causa']} llamadas={c['llamadas']} entrada={c['tokens_entrada']} USD {c['costo_usd']}")
    salida["costo_usd"] = round(sum(c["total"]["costo_usd"] for v in ("sin_contexto", "con_contexto") for c in salida[v])
                                + sum(c["costo_usd"] for c in salida["un_agente"]), 6)
    return salida


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--en-vivo", action="store_true", help="corre el enrutador y el supervisor con Claude Haiku 5.5")
    a = p.parse_args()

    SALIDA.parent.mkdir(exist_ok=True)
    datos = {"fecha": date.today().isoformat(), "modo": "sin clave; el enrutador y el bucle usan nodos simulados",
             "pedidos": d.PEDIDOS, "enrutador": enrutador_simulado(), "bucle": bucle_entre_agentes(),
             "tokens": tokens_sin_clave()}
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Escribí {SALIDA.relative_to(AQUI)}")
    print("  bucle:", datos["bucle"]["error"])
    print("  recorrido P-04:", datos["enrutador"]["recorridos"][3])
    print("  tokens:", datos["tokens"])

    if a.en_vivo:
        if not cargar_clave():
            raise SystemExit("No encontré ANTHROPIC_API_KEY en el .env del curso.")
        reales = {"modelo": MODELO, "fecha": date.today().isoformat(), "modo": "en vivo", "parametros": PARAMETROS,
                  "rutas": rutas_reales(), "supervisor": supervisor_y_un_agente()}
        reales["costo_total_usd"] = round(reales["rutas"]["costo_usd"] + reales["supervisor"]["costo_usd"], 6)
        SALIDA_REAL.write_text(json.dumps(reales, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"Escribí {SALIDA_REAL.relative_to(AQUI)} · rutas {reales['rutas']['aciertos']}/{reales['rutas']['total']}"
              f" · costo total USD {reales['costo_total_usd']}")


if __name__ == "__main__":
    main()
