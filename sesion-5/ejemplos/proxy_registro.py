"""Intermediario local: lanza el servidor MCP por stdio y anota cada mensaje JSON-RPC que cruza. No usa la red.

mcp_s5.py lo usa para capturar los mensajes reales de «Una llamada por MCP».
Uso: python proxy_registro.py <registro.jsonl> <servidor.py>
"""
import json
import subprocess
import sys
import threading
import time

registro, servidor = sys.argv[1], sys.argv[2]
hijo = subprocess.Popen([sys.executable, servidor], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
candado = threading.Lock()


def anotar(direccion: str, linea: bytes) -> None:
    with candado, open(registro, "a", encoding="utf-8") as f:
        f.write(json.dumps({"t": round(time.time(), 3), "dir": direccion, "msg": json.loads(linea.decode("utf-8"))}, ensure_ascii=False) + "\n")


def del_servidor() -> None:
    for linea in hijo.stdout:
        anotar("servidor→cliente", linea)
        sys.stdout.buffer.write(linea)
        sys.stdout.buffer.flush()


threading.Thread(target=del_servidor, daemon=True).start()
for linea in sys.stdin.buffer:  # del cliente al servidor
    anotar("cliente→servidor", linea)
    hijo.stdin.write(linea)
    hijo.stdin.flush()
hijo.stdin.close()
hijo.wait(timeout=5)
