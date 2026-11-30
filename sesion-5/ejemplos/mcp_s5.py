"""La mesa de ayuda de FotoNube por MCP: los datos del bloque 5.2.

FotoNube es una app de fotos ficticia del curso. Sus tickets son ficticios. Nada usa la red:
el servidor FastMCP corre en el mismo proceso o por stdio, un canal local.

Qué produce (en datos/mcp_s5.json):
- las herramientas que el cliente MCPAdapter descubre en el servidor, con sus anotaciones de MCP;
- los mensajes JSON-RPC reales entre el cliente y el servidor, capturados por stdio con proxy_registro.py;
- la traza del agente que usa esas herramientas, un error de una herramienta y el modo de solo lectura;
- la llamada que el modelo propone cuando sí tiene la herramienta de escritura. No se ejecuta.

Modos:
- sin argumentos, el modelo es un modelo simulado de LangChain (marca «simulado»);
- con --en-vivo, el modelo es Claude Haiku 5.5, con la clave del curso. La clave se carga desde el archivo
  .env con python-dotenv y nunca se imprime.

Uso, con las versiones del curso y el extra de MCP (pip install "langchain[mcp]==1.5.0"):
    python mcp_s5.py            # modelo simulado
    python mcp_s5.py --en-vivo  # Claude Haiku 5.5
"""
import argparse
import asyncio
import importlib.metadata as md
import json
import os
import sys
import tempfile
import time
import warnings
from datetime import date
from pathlib import Path

with warnings.catch_warnings(record=True) as avisos:
    warnings.simplefilter("always")
    from langchain.mcp import MCPAdapter  # en beta: emite LangChainBetaWarning
AVISO_BETA = [str(a.message) for a in avisos]

from fastmcp.client.transports import StdioTransport
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, ToolCall

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import servidor_tickets as st  # noqa: E402

RAIZ_CURSO = AQUI.parent.parent
SALIDA = AQUI / "datos" / "mcp_s5.json"
MODELO = "claude-haiku-5-5"
PARAMETROS = {"max_tokens": 512, "timeout": 60, "max_retries": 2}
PRECIOS = {"entrada": 0.10, "salida": 0.50}
INSTRUCCIONES = (
    "Eres el asistente de soporte de FotoNube, una app de fotos. "
    "Usa las herramientas para consultar y atender los tickets. Responde en una o dos oraciones."
)
PEDIDOS = {
    "leer": "¿Qué tickets abiertos hay sobre la subida de fotos?",
    "error": "Comenta en el ticket T-999 que ya lo revisamos.",
    "escribir": "Agrega al ticket T-102 este comentario: el arreglo sale en la versión 4.2.2.",
}


class ModeloSimulado(GenericFakeChatModel):
    """Modelo simulado de LangChain: devuelve mensajes escritos a mano. bind_tools devuelve el mismo modelo."""

    def bind_tools(self, tools, **kwargs):
        return self


GUIONES = {
    "leer": [AIMessage(content="", tool_calls=[{"name": "buscar_tickets", "args": {"texto": "subida de fotos", "estado": "abierto"}, "id": "sim-1"}]),
             AIMessage(content="Hay dos tickets abiertos: T-102, la app se cierra al subir fotos desde la galería, y T-105, la subida se detiene con poca batería.")],
    "error": [AIMessage(content="", tool_calls=[{"name": "comentar_ticket", "args": {"id_ticket": "T-999", "comentario": "Ya lo revisamos."}, "id": "sim-2"}]),
              AIMessage(content="No pude comentar: el ticket T-999 no existe. ¿Me confirmas el id? Tiene el formato T-101.")],
    "solo_lectura": [AIMessage(content="No puedo agregar comentarios: solo tengo una herramienta para buscar tickets.")],
    "propuesta": [AIMessage(content="", tool_calls=[{"name": "comentar_ticket", "args": {"id_ticket": "T-102", "comentario": "El arreglo sale en la versión 4.2.2."}, "id": "sim-3"}])],
}


def costo(entrada: int, salida: int) -> float:
    return round((entrada * PRECIOS["entrada"] + salida * PRECIOS["salida"]) / 1e6, 8)


def texto_de(m) -> str:
    t = m.text
    return t if isinstance(t, str) else str(t)


def mensajes_de(resultado) -> list:
    salida = []
    for m in resultado["messages"]:
        d = {"tipo": m.type, "texto": texto_de(m)}
        if m.type == "ai":
            d["llamadas"] = [{"name": c["name"], "args": c["args"], "id": c.get("id")} for c in m.tool_calls]
            uso = m.usage_metadata or {}
            d["tokens_entrada"] = int(uso.get("input_tokens", 0))
            d["tokens_salida"] = int(uso.get("output_tokens", 0))
            d["stop_reason"] = (m.response_metadata or {}).get("stop_reason")
        if m.type == "tool":
            d["tool_call_id"] = m.tool_call_id
            d["status"] = m.status
            d["nombre"] = m.name
        salida.append(d)
    return salida


def crear_modelo(en_vivo: bool, guion: str):
    if not en_vivo:
        return ModeloSimulado(messages=iter(GUIONES[guion]))
    from dotenv import dotenv_values
    from langchain_anthropic import ChatAnthropic
    clave = dotenv_values(RAIZ_CURSO / ".env").get("ANTHROPIC_API_KEY")
    if not clave:
        raise SystemExit("No encontré ANTHROPIC_API_KEY en el archivo .env del curso.")
    return ChatAnthropic(model=MODELO, api_key=clave, **PARAMETROS)


def solo_lectura(herramientas: list) -> list:
    """El mínimo privilegio: solo las herramientas que el servidor marca como de solo lectura."""
    return [h for h in herramientas if h.metadata["mcp"]["tool"].get("annotations", {}).get("read_only_hint")]


async def correr_agente(modelo, herramientas, pedido: str) -> dict:
    agente = create_agent(modelo, tools=herramientas, system_prompt=INSTRUCCIONES, middleware=[ModelCallLimitMiddleware(run_limit=4)])
    inicio = time.perf_counter()
    resultado = await agente.ainvoke({"messages": [{"role": "user", "content": pedido}]})
    return {"pedido": pedido, "herramientas": [h.name for h in herramientas], "latencia_s": round(time.perf_counter() - inicio, 2),
            "mensajes": mensajes_de(resultado)}


async def principal(en_vivo: bool) -> dict:
    datos = {"fecha": date.today().isoformat(), "modo": "en_vivo" if en_vivo else "simulado", "modelo": MODELO if en_vivo else "simulado",
             "instrucciones": INSTRUCCIONES, "aviso_beta": AVISO_BETA, "permisos": st.PERMISOS,
             "versiones": {p: md.version(p) for p in ("langchain", "langchain-core", "langgraph", "fastmcp", "mcp")}}

    # 1. En el mismo proceso: el cliente descubre las herramientas del servidor, como en el Laboratorio 5B.
    async with MCPAdapter(st.mcp) as adaptador:
        herramientas = await adaptador.list_tools()
    datos["herramientas"] = [{"nombre": h.name, "descripcion": h.description, "args": h.args,
                              "anotaciones": h.metadata["mcp"]["tool"].get("annotations", {}), **st.PERMISOS[h.name]} for h in herramientas]
    lectura = solo_lectura(herramientas)
    datos["solo_lectura"] = [h.name for h in lectura]

    # 2. Por stdio, con el intermediario que anota cada mensaje JSON-RPC.
    with tempfile.TemporaryDirectory() as carpeta:
        registro = os.path.join(carpeta, "registro.jsonl")
        transporte = StdioTransport(command=sys.executable, args=[str(AQUI / "proxy_registro.py"), registro, str(AQUI / "servidor_tickets.py")])
        async with MCPAdapter(transporte) as adaptador:
            por_stdio = await adaptador.list_tools()
            datos["traza_leer"] = await correr_agente(crear_modelo(en_vivo, "leer"), por_stdio, PEDIDOS["leer"])
            datos["traza_error"] = await correr_agente(crear_modelo(en_vivo, "error"), por_stdio, PEDIDOS["error"])
        await asyncio.sleep(0.5)
        datos["registro"] = [json.loads(linea) for linea in open(registro, encoding="utf-8")]

    # 3. El modo de solo lectura: el mismo pedido de escritura, sin la herramienta de escritura.
    datos["traza_solo_lectura"] = await correr_agente(crear_modelo(en_vivo, "solo_lectura"), lectura, PEDIDOS["escribir"])

    # 4. Con permiso de escritura: solo la llamada que propone el modelo. No se ejecuta: esperaría una aprobación.
    modelo = crear_modelo(en_vivo, "propuesta").bind_tools(herramientas)
    r = await modelo.ainvoke([{"role": "system", "content": INSTRUCCIONES}, {"role": "user", "content": PEDIDOS["escribir"]}])
    uso = r.usage_metadata or {}
    datos["propuesta_escritura"] = {"pedido": PEDIDOS["escribir"], "llamadas": [{"name": c["name"], "args": c["args"]} for c in r.tool_calls],
                                    "texto": texto_de(r), "tokens_entrada": int(uso.get("input_tokens", 0)),
                                    "tokens_salida": int(uso.get("output_tokens", 0)), "ejecutada": False}

    # Totales de tokens y costo del modelo
    trazas = [datos["traza_leer"], datos["traza_error"], datos["traza_solo_lectura"]]
    ent = sum(m.get("tokens_entrada", 0) for t in trazas for m in t["mensajes"]) + datos["propuesta_escritura"]["tokens_entrada"]
    sal = sum(m.get("tokens_salida", 0) for t in trazas for m in t["mensajes"]) + datos["propuesta_escritura"]["tokens_salida"]
    datos["total"] = {"tokens_entrada": ent, "tokens_salida": sal, "costo_usd": costo(ent, sal)}
    return datos


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--en-vivo", action="store_true", help="usa Claude Haiku 5.5 con la clave del curso")
    args = parser.parse_args()
    datos = asyncio.run(principal(args.en_vivo))
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    metodos = [d["msg"].get("method") for d in datos["registro"] if "method" in d["msg"]]
    print(f"Listo: {SALIDA.name}. Mensajes JSON-RPC: {len(datos['registro'])} ({', '.join(metodos)}). Costo: USD {datos['total']['costo_usd']:.5f}.")


if __name__ == "__main__":
    main()
