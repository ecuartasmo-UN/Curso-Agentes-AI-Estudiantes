"""Los datos del bloque 6.1: qué entra al contexto en cada paso, y qué hacen recortar, resumir y limitar.

FotoNube es una app de fotos ficticia del curso. La conversación de soporte y los registros también son ficticios.

Qué produce:
- datos/contexto_s6.json, sin clave:
  - los tokens de cada paso de la conversación de soporte, por capa: instrucciones, memoria, conversación y
    resultados de herramientas. Contados con tiktoken y o200k_base;
  - el costo de cada llamada con los precios de Claude Haiku 5.5 del Anexo G.1, con la tarifa de más de
    100 000 tokens de entrada;
  - los tokens de cada paso con cada control: sin control, recortar, resumir y limitar;
  - lo que muestra un middleware before_model justo antes del modelo.
- datos/contexto_reales_s6.json, con --en-vivo y la clave del curso:
  - el conteo de Anthropic de la última llamada sin control (count_tokens, que no cobra);
  - la nota de cierre real de Claude Haiku 5.5 con cada control, y los dos resúmenes reales.
  Cada respuesta guarda su modelo, su fecha, sus tokens y su costo.

La clave se carga desde el archivo .env del curso con python-dotenv y nunca se imprime.

Uso, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22, langchain-anthropic 1.7.10):
    python contexto_s6.py            # sin clave: tokens, costos y controles
    python contexto_s6.py --en-vivo  # además, los resúmenes y las respuestas reales
"""
import argparse
import json
import time
from datetime import date, datetime
from pathlib import Path

import tiktoken
from langchain.agents import create_agent
from langchain.agents.middleware import (ClearToolUsesEdit, ContextEditingMiddleware, ModelCallLimitMiddleware,
                                         SummarizationMiddleware, before_model)
from langchain.tools import tool
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage, HumanMessage, RemoveMessage, SystemMessage, ToolMessage, trim_messages
from langgraph.graph.message import REMOVE_ALL_MESSAGES

import datos_fotonube_s6 as d

AQUI = Path(__file__).resolve().parent
RAIZ_CURSO = AQUI.parent.parent  # la carpeta «Agentes AI», donde vive el archivo .env
SALIDA = AQUI / "datos" / "contexto_s6.json"
SALIDA_REAL = AQUI / "datos" / "contexto_reales_s6.json"
ENC = tiktoken.get_encoding("o200k_base")
MODELO = "claude-haiku-5-5"
PARAMETROS = {"max_tokens": 512, "timeout": 60, "max_retries": 2, "thinking": {"type": "disabled"}}
# Claude Haiku 5.5, USD por millón de tokens (Anexo G.1). Por encima de 100 000 tokens de entrada, la tarifa larga
PRECIOS = {"entrada": 0.10, "salida": 0.50, "entrada_larga": 0.50, "salida_larga": 2.50, "umbral": 100_000}

# Los controles, con sus valores
RECORTE_MENSAJES = 8            # recortar: los últimos 8 mensajes de la conversación
RESUMEN_DISPARADOR = 8_000      # resumir: cuando el contexto pasa de 8 000 tokens
RESUMEN_CONSERVA = 4            # resumir: los últimos 4 mensajes quedan sin resumir
LIMITE_LINEAS = 20              # limitar: la herramienta devuelve como máximo 20 líneas
BORRAR_DISPARADOR = 6_000       # limitar: borra los resultados viejos cuando el contexto pasa de 6 000 tokens
BORRAR_CONSERVA = 1             # limitar: conserva el resultado más reciente
MARCA_BORRADO = "[resultado borrado]"

# El prompt del resumen, en español. Debe traer {messages}. El de LangChain, por defecto, está en inglés.
PROMPT_RESUMEN = (
    "Resume esta conversación de soporte para poder continuarla. Conserva los datos necesarios para seguir, "
    "como los identificadores, las versiones y los códigos de error. Escribe en español, en cinco oraciones "
    "como máximo.\n\n<mensajes>\n{messages}\n</mensajes>"
)


def tokens(texto: str) -> int:
    return len(ENC.encode(texto))


def texto_de(m) -> str:
    """El texto que cuenta de un mensaje: su contenido y, si pide una herramienta, su nombre y sus argumentos."""
    texto = m.content if isinstance(m.content, str) else json.dumps(m.content, ensure_ascii=False)
    for llamada in getattr(m, "tool_calls", None) or []:
        texto += llamada["name"] + json.dumps(llamada["args"], ensure_ascii=False)
    return texto


def contar(mensajes) -> int:
    """El contador de tokens de los controles: o200k_base sobre el texto de cada mensaje."""
    return sum(tokens(texto_de(m)) for m in mensajes)


def capa(m) -> str:
    if isinstance(m, ToolMessage):
        return "resultados"
    if isinstance(m, HumanMessage) and m.additional_kwargs.get("lc_source") == "summarization":
        return "resumen"
    return "conversacion"


def costo(entrada: int, salida: int = 0) -> float:
    larga = entrada > PRECIOS["umbral"]
    pe, ps = (PRECIOS["entrada_larga"], PRECIOS["salida_larga"]) if larga else (PRECIOS["entrada"], PRECIOS["salida"])
    return (entrada * pe + salida * ps) / 1_000_000


def mensajes_de_la_conversacion(limite: int | None = None) -> list:
    """La conversación como mensajes de LangChain. Cada llamada a la herramienta va con su resultado."""
    mensajes, n = [], 0
    for rol, texto in d.CONVERSACION:
        if rol == "usuario":
            mensajes.append(HumanMessage(texto))
        elif rol == "asistente":
            mensajes.append(AIMessage(texto))
        else:  # la herramienta: la pide el mensaje anterior del asistente, y su resultado llega como ToolMessage
            n += 1
            llamada = {"name": "buscar_en_registros", "args": {"texto": texto}, "id": f"llamada_{n}", "type": "tool_call"}
            anterior = mensajes[-1]
            if isinstance(anterior, AIMessage) and not anterior.tool_calls:
                mensajes[-1] = AIMessage(anterior.content, tool_calls=[llamada])
            else:
                mensajes.append(AIMessage("", tool_calls=[llamada]))
            mensajes.append(ToolMessage(d.registros(texto, limite), tool_call_id=llamada["id"]))
    return mensajes


def pasos_de(mensajes: list) -> list[int]:
    """Los pasos: cada llamada al modelo. El modelo responde después de un mensaje del usuario o de un resultado."""
    return [i + 1 for i, m in enumerate(mensajes) if isinstance(m, (HumanMessage, ToolMessage))]


# ------------------------------------------------------------------ los controles, aplicados paso por paso
def recortar(historia: list) -> list:
    """Como en la documentación de LangChain: cuenta mensajes con len y deja los últimos, desde uno del usuario."""
    return trim_messages(historia, max_tokens=RECORTE_MENSAJES, token_counter=len, strategy="last",
                         start_on="human", allow_partial=False)


def resumir(contexto: list, resumen_tokens: int) -> list:
    """Como SummarizationMiddleware: si pasa del disparador, lo anterior a los últimos 4 mensajes se vuelve un resumen.
    El resumen queda en el estado: el paso siguiente parte de él, y se vuelve a resumir si pasa otra vez."""
    if contar(contexto) <= RESUMEN_DISPARADOR:
        return contexto
    corte = len(contexto) - RESUMEN_CONSERVA
    while corte > 0 and isinstance(contexto[corte], ToolMessage):  # no separa una llamada de su resultado
        corte -= 1
    return [HumanMessage("[resumen]", additional_kwargs={"lc_source": "summarization",
                                                         "tokens": resumen_tokens})] + contexto[corte:]


def limitar(historia: list) -> list:
    """Como ClearToolUsesEdit: si pasa del disparador, borra los resultados viejos y conserva el último."""
    contexto = list(historia)
    if contar(contexto) > BORRAR_DISPARADOR:
        idx = [i for i, m in enumerate(contexto) if isinstance(m, ToolMessage)]
        for i in idx[:-BORRAR_CONSERVA]:
            contexto[i] = ToolMessage(MARCA_BORRADO, tool_call_id=contexto[i].tool_call_id)
    return contexto


def capas_de(contexto: list) -> dict:
    out = {"instrucciones": tokens(d.INSTRUCCIONES), "memoria": tokens(d.MEMORIA), "conversacion": 0,
           "resultados": 0, "resumen": 0}
    for m in contexto:
        c = capa(m)
        out[c] += m.additional_kwargs.get("tokens", 0) if c == "resumen" else tokens(texto_de(m))
    out["total"] = sum(v for k, v in out.items())
    out["costo_usd"] = round(costo(out["total"], 60), 7)  # 60 tokens de salida por paso, un supuesto
    return out


def pasos_con_controles(resumen_tokens: int = 300) -> dict:
    completa = mensajes_de_la_conversacion()
    limitada = mensajes_de_la_conversacion(limite=LIMITE_LINEAS)
    salida = {"sin_control": [], "recortar": [], "resumir": [], "limitar": []}
    resumido, visto = [], 0
    for corte in pasos_de(completa):
        historia = completa[:corte]
        salida["sin_control"].append(capas_de(historia))
        salida["recortar"].append(capas_de(recortar(historia)))
        resumido = resumir(resumido + completa[visto:corte], resumen_tokens)  # acumula, como el middleware
        visto = corte
        salida["resumir"].append(capas_de(resumido))
    for corte in pasos_de(limitada):
        salida["limitar"].append(capas_de(limitar(limitada[:corte])))
    return salida


# ------------------------------------------------------------------ ver el contexto antes del modelo
class ModeloSimulado(FakeMessagesListChatModel):
    """Un modelo simulado que acepta herramientas: su bind_tools devuelve el mismo modelo (docs de LangChain)."""

    def bind_tools(self, tools, **kwargs):
        return self


def ver_contexto_antes_del_modelo() -> list[str]:
    """Un middleware before_model imprime lo que el modelo va a leer. Con un modelo simulado: no gasta tokens."""
    lineas = []

    @before_model
    def ver_contexto(state, runtime):
        for m in state["messages"]:
            lineas.append(f"{m.type:<6} {tokens(texto_de(m)):>6} tokens")
        return None

    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca líneas en los registros de sincronización de FotoNube."""
        return d.registros(texto, LIMITE_LINEAS)

    modelo = ModeloSimulado(responses=[AIMessage("Nota de cierre de ejemplo.")])
    agente = create_agent(modelo, tools=[buscar_en_registros], system_prompt=d.INSTRUCCIONES + "\n\n" + d.MEMORIA,
                          middleware=[ver_contexto])
    historia = mensajes_de_la_conversacion()[:6]  # los primeros mensajes, con un resultado de la herramienta
    agente.invoke({"messages": historia + [HumanMessage("¿Qué otros errores aparecen?")]})
    return lineas


# ------------------------------------------------------------------ las llamadas reales
def cargar_clave() -> bool:
    from dotenv import load_dotenv
    import os
    load_dotenv(RAIZ_CURSO / ".env")
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


class Llamadas(BaseCallbackHandler):
    """Anota los tokens de cada llamada al modelo, también la del resumen. Así cada una lleva su propia tarifa."""

    def __init__(self):
        self.llamadas = []

    def on_llm_end(self, response, **kwargs):
        for generaciones in response.generations:
            for g in generaciones:
                uso = getattr(getattr(g, "message", None), "usage_metadata", None)
                if uso:
                    self.llamadas.append({"entrada": uso["input_tokens"], "salida": uso["output_tokens"]})


def nota_de_cierre(historia: list, control: str, limite: int | None) -> dict:
    """La última llamada: la conversación, la pregunta final y un control. Devuelve la nota y sus tokens."""
    from langchain.chat_models import init_chat_model

    anotador = Llamadas()
    modelo = init_chat_model(f"anthropic:{MODELO}", callbacks=[anotador], **PARAMETROS)
    middleware = {
        "sin_control": [],
        "recortar": [recortar_middleware()],
        "resumir_por_defecto": [SummarizationMiddleware(
            modelo, trigger=("tokens", RESUMEN_DISPARADOR), keep=("messages", RESUMEN_CONSERVA),
            summary_prompt=PROMPT_RESUMEN)],
        "resumir_toda_la_conversacion": [SummarizationMiddleware(
            modelo, trigger=("tokens", RESUMEN_DISPARADOR), keep=("messages", RESUMEN_CONSERVA),
            summary_prompt=PROMPT_RESUMEN, trim_tokens_to_summarize=None)],
        "limitar": [ContextEditingMiddleware(edits=[ClearToolUsesEdit(
            trigger=BORRAR_DISPARADOR, keep=BORRAR_CONSERVA, placeholder=MARCA_BORRADO)])],
    }[control]

    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca líneas en los registros de sincronización de FotoNube. Devuelve las líneas que contienen el texto."""
        return d.registros(texto, limite)

    agente = create_agent(modelo, tools=[buscar_en_registros], system_prompt=d.INSTRUCCIONES + "\n\n" + d.MEMORIA,
                          middleware=middleware + [ModelCallLimitMiddleware(run_limit=3, exit_behavior="end")])
    inicio = time.time()
    estado = agente.invoke({"messages": historia + [HumanMessage(d.PREGUNTA_FINAL)]})
    segundos = round(time.time() - inicio, 2)
    final = estado["messages"][-1]
    resumen = next((m.content for m in estado["messages"]
                    if isinstance(m, HumanMessage) and m.additional_kwargs.get("lc_source") == "summarization"), None)
    nota = final.content if isinstance(final.content, str) else " ".join(
        b.get("text", "") for b in final.content if isinstance(b, dict))
    llamadas = anotador.llamadas
    return {
        "nota": nota.strip(),
        "conserva": {dato: dato in nota for dato in d.DATOS_CLAVE},
        "resumen": resumen.removeprefix("Here is a summary of the conversation to date:\n\n") if resumen else None,
        "llamadas": llamadas,
        "tokens_ultima_llamada": llamadas[-1] if llamadas else None,
        "costo_usd": round(sum(costo(c["entrada"], c["salida"]) for c in llamadas), 6),
        "latencia_s": segundos,
        "herramientas_llamadas": [c["name"] for m in estado["messages"] if isinstance(m, AIMessage)
                                  for c in (m.tool_calls or [])][-3:],
    }


def en_vivo() -> dict:
    from langchain.chat_models import init_chat_model

    completa = mensajes_de_la_conversacion()
    limitada = mensajes_de_la_conversacion(limite=LIMITE_LINEAS)

    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca líneas en los registros de sincronización de FotoNube. Devuelve las líneas que contienen el texto."""
        return d.registros(texto)

    # El conteo de Anthropic de la última llamada sin control: count_tokens no cobra
    try:
        contador = init_chat_model(f"anthropic:{MODELO}", **PARAMETROS)
        conteo = contador.get_num_tokens_from_messages(
            [SystemMessage(d.INSTRUCCIONES + "\n\n" + d.MEMORIA)] + completa + [HumanMessage(d.PREGUNTA_FINAL)],
            tools=[buscar_en_registros])
    except Exception as e:  # el conteo es opcional: si falla, se anota
        conteo = f"no disponible: {type(e).__name__}"

    respuestas = {}
    for nombre, historia, limite in (("sin_control", completa, None), ("recortar", completa, None),
                                     ("resumir_por_defecto", completa, None),
                                     ("resumir_toda_la_conversacion", completa, None),
                                     ("limitar", limitada, LIMITE_LINEAS)):
        respuestas[nombre] = nota_de_cierre(historia, nombre, limite)
        r = respuestas[nombre]
        print(f"  {nombre}: {r['nota'][:110]} · conserva {r['conserva']} · {len(r['llamadas'])} llamadas · "
              f"USD {r['costo_usd']}")
    return {
        "modelo": MODELO, "fecha": date.today().isoformat(), "modo": "en vivo",
        "parametros": {k: v for k, v in PARAMETROS.items()},
        "conteo_anthropic_ultima_llamada_sin_control": conteo,
        "respuestas": respuestas,
        "costo_total_usd": round(sum(r["costo_usd"] for r in respuestas.values()), 6),
    }


def recortar_middleware():
    """Recortar con un middleware before_model: deja los últimos 8 mensajes, desde un mensaje del usuario."""

    @before_model
    def recortar_mensajes(state, runtime):
        recortados = recortar(state["messages"])
        return {"messages": [RemoveMessage(id=REMOVE_ALL_MESSAGES), *recortados]}

    return recortar_mensajes


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--en-vivo", action="store_true", help="llama a Claude Haiku 5.5 con la clave del curso")
    args = parser.parse_args()

    completa = mensajes_de_la_conversacion()
    resultado = {
        "generado": datetime.now().isoformat(timespec="seconds"),
        "tokenizer": "tiktoken 0.14.0, o200k_base",
        "precios": PRECIOS,
        "controles": {"recortar_mensajes": RECORTE_MENSAJES, "resumir_disparador": RESUMEN_DISPARADOR,
                      "resumir_conserva_mensajes": RESUMEN_CONSERVA, "limite_lineas": LIMITE_LINEAS,
                      "borrar_disparador": BORRAR_DISPARADOR, "borrar_conserva": BORRAR_CONSERVA},
        "instrucciones": d.INSTRUCCIONES, "memoria": d.MEMORIA, "pregunta_final": d.PREGUNTA_FINAL,
        "datos_clave": d.DATOS_CLAVE,
        "conversacion": [{"rol": rol, "texto": t} for rol, t in d.CONVERSACION],
        "resultados_herramienta": [{"consulta": t, "lineas": d.registros(t).count("\n") + 1,
                                    "tokens": tokens(d.registros(t)), "primeras": d.registros(t).split("\n")[:3]}
                                   for rol, t in d.CONVERSACION if rol == "herramienta"],
        "antes_del_modelo": ver_contexto_antes_del_modelo(),
    }
    resumen_tokens = 300  # sin clave, un tamaño de resumen estimado; con --en-vivo, el del resumen real
    if args.en_vivo:
        if not cargar_clave():
            raise SystemExit("No encontré ANTHROPIC_API_KEY en el .env del curso.")
        reales = en_vivo()
        SALIDA_REAL.write_text(json.dumps(reales, ensure_ascii=False, indent=1), encoding="utf-8")
        r = reales["respuestas"]["resumir_toda_la_conversacion"]["resumen"]
        resumen_tokens = tokens(r) if r else resumen_tokens
        print(f"Escrito: {SALIDA_REAL.name} · USD {reales['costo_total_usd']}")
    elif SALIDA_REAL.exists():
        r = json.loads(SALIDA_REAL.read_text(encoding="utf-8"))["respuestas"]["resumir_toda_la_conversacion"]["resumen"]
        resumen_tokens = tokens(r) if r else resumen_tokens
    resultado["resumen_tokens"] = resumen_tokens
    resultado["pasos"] = pasos_con_controles(resumen_tokens)
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(resultado, ensure_ascii=False, indent=1), encoding="utf-8")
    ultimo = resultado["pasos"]["sin_control"][-1]
    print(f"Escrito: {SALIDA.name} · {len(resultado['pasos']['sin_control'])} pasos · último paso sin control: "
          f"{ultimo['total']} tokens, USD {ultimo['costo_usd']}")
    for nombre in ("recortar", "resumir", "limitar"):
        print(f"  {nombre}: último paso {resultado['pasos'][nombre][-1]['total']} tokens")


if __name__ == "__main__":
    main()
