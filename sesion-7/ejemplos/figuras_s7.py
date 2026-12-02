"""Corre el código de las figuras de las diapositivas de la sesión 7, con un modelo simulado de LangChain.

No usa la clave: los modelos simulados devuelven respuestas fijas. Sirve para comprobar que cada figura corre
con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22).

Uso:
    python figuras_s7.py
"""
import sys
from typing import Literal

from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware, PIIMiddleware
from langchain.tools import tool
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command
from typing_extensions import TypedDict


class ModeloSimulado(FakeMessagesListChatModel):
    """Un modelo simulado que acepta herramientas: su bind_tools devuelve el mismo modelo (docs de LangChain)."""

    def bind_tools(self, tools, **kwargs):
        return self


def llamada(nombre, args, i="1"):
    return AIMessage("", tool_calls=[{"name": nombre, "args": args, "id": f"llamada_{i}", "type": "tool_call"}])


def figura_enrutador():
    """Bloque 7.1: la arista del enrutador."""
    class Estado(TypedDict, total=False):
        pedido: str
        ruta: Literal["codigo", "documentacion", "despliegue", "respaldo"]

    def clasificar(estado: Estado) -> Estado:  # aquí, el modelo elige la ruta; en la figura, una regla fija
        return {"ruta": "respaldo" if "ayer" in estado["pedido"] else "codigo"}

    # --- figura ---
    grafo = StateGraph(Estado)
    grafo.add_node("clasificar", clasificar)
    grafo.add_edge(START, "clasificar")
    grafo.add_conditional_edges("clasificar", lambda estado: estado["ruta"],
                                ["codigo", "documentacion", "despliegue", "respaldo"])
    # --- fin de la figura ---
    for ruta in ["codigo", "documentacion", "despliegue", "respaldo"]:
        grafo.add_node(ruta, lambda estado: {})
        grafo.add_edge(ruta, END)
    pasos = [list(p.keys())[0] for p in grafo.compile().stream({"pedido": "Arregla lo de ayer."}, stream_mode="updates")]
    print("enrutador:", pasos)
    assert pasos == ["clasificar", "respaldo"]


def figura_subagente():
    """Bloque 7.1: un subagente usado como herramienta del supervisor."""
    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca en los registros de producción."""
        return "subir_lote version=4.3.0 llamadas_api=24 respuestas_429=2 latencia_ms=2310"

    modelo_revisor = ModeloSimulado(responses=[llamada("buscar_en_registros", {"texto": "subir_lote"}),
                                               AIMessage("La 4.3.0 hace una llamada por foto y recibe 429.")])
    modelo_supervisor = ModeloSimulado(responses=[llamada("revisar_registros", {"pedido": "¿Por qué subió la latencia?"}),
                                                  AIMessage("La latencia subió por las llamadas por foto.")])
    # --- figura ---
    revisor = create_agent(modelo_revisor, tools=[buscar_en_registros], system_prompt="Eres el revisor de registros.")
    @tool("revisar_registros", description="Revisa los registros de producción y devuelve un resumen corto")
    def revisar_registros(pedido: str) -> str:
        return revisor.invoke({"messages": [{"role": "user", "content": pedido}]})["messages"][-1].content
    supervisor = create_agent(modelo_supervisor, tools=[revisar_registros])
    # --- fin de la figura ---
    r = supervisor.invoke({"messages": [{"role": "user", "content": "¿Por qué subió la latencia de la subida?"}]})
    print("subagente:", [type(m).__name__ for m in r["messages"]], "·", r["messages"][-1].content)
    assert "llamada por foto" in r["messages"][2].content


def figura_aprobacion():
    """Bloque 7.2: la aprobación humana antes de escribir, con la pausa y la reanudación."""
    hechos = []

    @tool
    def cerrar_ticket(ticket_id: str, motivo: str) -> str:
        """Cierra un ticket de soporte."""
        hechos.append(ticket_id)
        return f"Ticket {ticket_id} cerrado."

    modelo = ModeloSimulado(responses=[llamada("cerrar_ticket", {"ticket_id": "T-4172", "motivo": "Resuelto"}),
                                       AIMessage("Entendido: no cerré ningún ticket.")])
    pedido = "Cierra el ticket del cliente."
    # --- figura ---
    agente = create_agent(modelo, tools=[cerrar_ticket],
        middleware=[HumanInTheLoopMiddleware(interrupt_on={"cerrar_ticket": True})],
        checkpointer=InMemorySaver())
    config = {"configurable": {"thread_id": "soporte-1"}}
    r = agente.invoke({"messages": [{"role": "user", "content": pedido}]}, config)
    agente.invoke(Command(resume={"decisions": [{"type": "reject", "message": "Es el T-4127"}]}), config)
    # --- fin de la figura ---
    print("aprobación: pausa", r["__interrupt__"][0].value["action_requests"][0]["name"], "· ejecutadas", hechos)
    assert hechos == []


def figura_filtro():
    """Bloque 7.2: el filtro de datos personales sobre la respuesta."""
    texto = "Le escribí a cliente.uno@example.com. Tarjeta 4111 1111 1111 1111, IP 203.0.113.7, cédula 12.345.678."
    modelo = ModeloSimulado(responses=[AIMessage(texto)])
    # --- figura ---
    middleware = [
        PIIMiddleware("email", strategy="redact", apply_to_output=True),
        PIIMiddleware("credit_card", strategy="mask", apply_to_output=True),
        PIIMiddleware("ip", strategy="hash", apply_to_output=True),
        PIIMiddleware("cedula", detector=r"\b\d{1,3}(?:\.\d{3}){2,3}\b", apply_to_output=True),
    ]
    # --- fin de la figura ---
    r = create_agent(modelo, tools=[], middleware=middleware).invoke({"messages": [{"role": "user", "content": "¿Ya le escribiste?"}]})
    print("filtro:", r["messages"][-1].content)
    assert "[REDACTED_EMAIL]" in r["messages"][-1].content and "[REDACTED_CEDULA]" in r["messages"][-1].content


if __name__ == "__main__":
    print(f"Python {sys.version.split()[0]}")
    figura_enrutador()
    figura_subagente()
    figura_aprobacion()
    figura_filtro()
    print("Las cuatro figuras corren.")
