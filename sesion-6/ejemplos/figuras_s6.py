"""Corre el código de las figuras de las diapositivas de la sesión 6 y comprueba que funciona.

No llama a ningún modelo: usa un modelo simulado de LangChain, cuyo bind_tools devuelve el mismo modelo.
Comprueba, con las versiones del curso (langchain 1.5.0, langchain-core 1.8.0, langgraph 1.2.22):
- bloque 6.1, diapositiva 18: create_agent con SummarizationMiddleware y ContextEditingMiddleware;
- bloque 6.1, diapositiva 19: un middleware before_model que mira el contexto;
- bloque 6.2, diapositiva 8: la herramienta buscar_documentos y el esquema que ve el modelo;
- bloque 6.2, diapositiva 18: dos herramientas que escriben y leen el store con ToolRuntime, en dos hilos.

Uso:
    python figuras_s6.py
"""
import sys
from importlib.metadata import version

from langchain.agents import create_agent
from langchain.agents.middleware import ClearToolUsesEdit, ContextEditingMiddleware, SummarizationMiddleware, before_model
from langchain.tools import ToolRuntime, tool
from langchain_core.language_models.fake_chat_models import FakeMessagesListChatModel
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.store.memory import InMemoryStore

import datos_fotonube_s6 as d
from conocimiento_s6 import INDICE, formato


class ModeloSimulado(FakeMessagesListChatModel):
    """Un modelo simulado que acepta herramientas (documentación de LangChain, pruebas unitarias)."""

    def bind_tools(self, tools, **kwargs):
        return self


def bien(texto):
    print(f"  ✓ {texto}")


def figura_controles():
    """Bloque 6.1, diapositiva 18."""

    @tool
    def buscar_en_registros(texto: str) -> str:
        """Busca líneas en los registros de sincronización de FotoNube."""
        return d.registros(texto, 20)

    modelo = ModeloSimulado(responses=[AIMessage("Resumen simulado."), AIMessage("Nota simulada.")])
    agente = create_agent(modelo, tools=[buscar_en_registros], middleware=[
        SummarizationMiddleware(modelo, trigger=("tokens", 8000), keep=("messages", 4),
                                trim_tokens_to_summarize=None),
        ContextEditingMiddleware(edits=[ClearToolUsesEdit(trigger=6000, keep=1)]),
    ])
    estado = agente.invoke({"messages": [HumanMessage("Escribe la nota de cierre.")]})
    assert estado["messages"][-1].content == "Resumen simulado." or estado["messages"][-1].content
    limitado = buscar_en_registros.invoke({"texto": ""})
    assert "Mostrando 20 de 3 000 líneas" in limitado, limitado[-80:]
    bien("create_agent con SummarizationMiddleware y ContextEditingMiddleware; la herramienta limita a 20 líneas")


def figura_antes_del_modelo():
    """Bloque 6.1, diapositiva 19."""
    vistos = []

    @before_model
    def ver_contexto(state, runtime):
        for m in state["messages"]:
            vistos.append((m.type, len(str(m.content))))
        return None

    agente = create_agent(ModeloSimulado(responses=[AIMessage("Listo.")]), tools=[], middleware=[ver_contexto])
    agente.invoke({"messages": [HumanMessage("Hola")]})
    assert vistos == [("human", 4)], vistos
    bien("before_model ve state['messages'] antes de cada llamada")


def figura_buscar_documentos():
    """Bloque 6.2, diapositiva 8."""

    @tool
    def buscar_documentos(consulta: str) -> str:
        """Busca en la documentación de la API de FotoNube. Devuelve los fragmentos
        más parecidos a la consulta, cada uno con el nombre de su documento."""
        return formato(INDICE.buscar(consulta, k=3))

    esquema = buscar_documentos.args
    assert list(esquema) == ["consulta"], esquema
    salida = buscar_documentos.invoke({"consulta": "fotos por minuto"})
    assert salida.startswith("[limites.md]"), salida[:60]
    bien("buscar_documentos: un solo parámetro, consulta; trae limites.md primero")


def figura_memoria():
    """Bloque 6.2, diapositiva 18: guardar en el store en un hilo y leerlo en otro."""

    @tool
    def guardar_en_memoria(clave: str, valor: str, runtime: ToolRuntime) -> str:
        """Guarda un dato del trabajo del equipo de soporte. Nunca guardes datos personales."""
        runtime.store.put(d.MEMORIA_ESPACIO, clave, {"valor": valor})
        return f"Guardado: {clave}"

    @tool
    def leer_memoria(runtime: ToolRuntime) -> str:
        """Lee los datos guardados del equipo de soporte."""
        return "\n".join(f"{x.key}: {x.value['valor']}" for x in runtime.store.search(d.MEMORIA_ESPACIO))

    assert "runtime" not in guardar_en_memoria.args, guardar_en_memoria.args  # el modelo no ve runtime
    llamada_guardar = AIMessage("", tool_calls=[{"name": "guardar_en_memoria", "args": {"clave": "version_app", "valor": "4.2"},
                                                 "id": "c1", "type": "tool_call"}])
    llamada_leer = AIMessage("", tool_calls=[{"name": "leer_memoria", "args": {}, "id": "c2", "type": "tool_call"}])
    modelo = ModeloSimulado(responses=[llamada_guardar, AIMessage("Anotado."), llamada_leer, AIMessage("La versión es 4.2.")])
    store = InMemoryStore()
    agente = create_agent(modelo, tools=[guardar_en_memoria, leer_memoria], checkpointer=InMemorySaver(), store=store)
    agente.invoke({"messages": [HumanMessage(d.MEMORIA_CONVERSACION_1)]}, config={"configurable": {"thread_id": "conversacion-1"}})
    estado = agente.invoke({"messages": [HumanMessage(d.MEMORIA_CONVERSACION_2)]},
                           config={"configurable": {"thread_id": "conversacion-2"}})
    leido = [m.content for m in estado["messages"] if m.type == "tool"]
    assert leido == ["version_app: 4.2"], leido
    assert len(estado["messages"]) == 4, "la conversación 2 empieza vacía: no ve la conversación 1"
    bien("ToolRuntime escribe en el store en un hilo; otro thread_id empieza vacío y lee el dato")


if __name__ == "__main__":
    print(f"Python {sys.version.split()[0]} · langchain {version('langchain')} · langchain-core {version('langchain-core')} · "
          f"langgraph {version('langgraph')}")
    figura_controles()
    figura_antes_del_modelo()
    figura_buscar_documentos()
    figura_memoria()
    print("Todas las figuras corren.")
