"""Comprueba que el código de las diapositivas corre con las versiones del curso.

Cada figura de código de las diapositivas se ejecuta aquí tal cual, o con lo mínimo para que corra:
1. la función con @tool de «Del decorador al esquema»: su esquema debe ser igual al de datos/herramientas_s5.json;
2. tool_calls y stop_reason (bloque 5.1, diapositiva 7), con Claude Haiku 5.5;
3. el servidor FastMCP (bloque 5.2, diapositiva 13): sus anotaciones llegan al cliente;
4. el cliente MCPAdapter con create_agent (bloque 5.2, diapositiva 14), con Claude Haiku 5.5;
5. el filtro de solo lectura (bloque 5.2, diapositiva 18).

Uso:
    python figuras_s5.py            # sin clave: las figuras 1, 3 y 5
    python figuras_s5.py --en-vivo  # también las figuras 2 y 4, con la clave del curso (menos de USD 0.001)
"""
import argparse
import asyncio
import json
import os
import sys
import warnings
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
warnings.filterwarnings("ignore", message=".*beta.*")


def figura_1() -> None:
    """La función de seis líneas, exactamente como en la diapositiva."""
    from typing import Literal

    from langchain.tools import tool
    from langchain_anthropic.chat_models import convert_to_anthropic_tool

    import herramientas_s5 as h

    buscar, PULL_REQUESTS = h.buscar, h.PULL_REQUESTS  # noqa: N806, lo usa el cuerpo de la función

    @tool
    def buscar_pull_requests(consulta: str, estado: Literal["abierto", "fusionado", "todos"] = "todos") -> str:
        """Busca pull requests del repositorio de FotoNube: los cambios de código propuestos o ya fusionados.
        Úsala para saber si un error ya se corrigió o qué cambió en el código.
        Un arreglo existe cuando su pull request está fusionado."""
        return buscar(PULL_REQUESTS, consulta, estado)

    datos = json.loads((AQUI / "datos" / "herramientas_s5.json").read_text(encoding="utf-8"))
    generado = convert_to_anthropic_tool(buscar_pull_requests)
    esperado = datos["decorador"]["definicion"]
    igual = generado == esperado
    print("1. El esquema de la figura coincide con el de datos/herramientas_s5.json:", igual)
    if not igual:
        # Python 3.13 quita la sangría de los docstrings al compilar; Python 3.11 la conserva en la descripción.
        limpio = {**generado, "description": "\n".join(l.strip() for l in generado["description"].splitlines())}
        print("   Igual salvo la sangría del docstring (Python 3.11 y 3.12 la conservan):", limpio == esperado)
    print("   Resultado de la herramienta:", buscar_pull_requests.invoke({"consulta": "visor de fotos", "estado": "fusionado"}).replace("\n", " / "))


def figura_2() -> None:
    from langchain_anthropic import ChatAnthropic

    import herramientas_s5 as h

    buscar_issues, buscar_pull_requests = h.buscar_issues_clara, h.buscar_pull_requests_clara
    instrucciones = {"role": "system", "content": h.INSTRUCCIONES}
    pedido = {"role": "user", "content": "¿Qué cambios ya fusionados tocaron el visor de fotos?"}
    modelo = ChatAnthropic(model="claude-haiku-5-5").bind_tools([buscar_issues, buscar_pull_requests])
    respuesta = modelo.invoke([instrucciones, pedido])
    print("2. tool_calls:", respuesta.tool_calls)
    print("   stop_reason:", respuesta.response_metadata["stop_reason"])


def figura_3() -> None:
    from fastmcp import Client

    from servidor_tickets import mcp

    async def listar():
        async with Client(mcp) as cliente:
            return await cliente.list_tools()

    herramientas = asyncio.run(listar())
    print("3. El servidor FastMCP expone:", [(t.name, t.annotations.read_only_hint) for t in herramientas])


def figura_4_y_5(en_vivo: bool) -> None:
    from langchain.agents import create_agent
    from langchain.mcp import MCPAdapter

    from servidor_tickets import mcp

    pedido = "¿Qué tickets abiertos hay sobre la subida de fotos?"

    async def correr():
        async with MCPAdapter(mcp) as adaptador:  # el servidor corre en el mismo proceso
            herramientas = await adaptador.list_tools()  # server/discover y tools/list
        lectura = [h for h in herramientas if h.metadata["mcp"]["tool"].get("annotations", {}).get("read_only_hint")]
        print("5. Solo lectura:", [h.name for h in lectura])
        if en_vivo:
            agente = create_agent("anthropic:claude-haiku-5-5", tools=herramientas)
            respuesta = await agente.ainvoke({"messages": [{"role": "user", "content": pedido}]})
            print("4. Respuesta del agente por MCP:", respuesta["messages"][-1].text)

    asyncio.run(correr())


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--en-vivo", action="store_true")
    args = parser.parse_args()
    if args.en_vivo:
        from dotenv import dotenv_values

        clave = dotenv_values(AQUI.parent.parent / ".env").get("ANTHROPIC_API_KEY")
        if not clave:
            raise SystemExit("No encontré ANTHROPIC_API_KEY en el archivo .env del curso.")
        os.environ["ANTHROPIC_API_KEY"] = clave  # solo para este proceso; nunca se imprime
    figura_1()
    if args.en_vivo:
        figura_2()
    figura_3()
    figura_4_y_5(args.en_vivo)


if __name__ == "__main__":
    main()
