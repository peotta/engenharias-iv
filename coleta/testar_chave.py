"""Testa a chave da Elsevier com uma única revista.

Mostra só se o acesso foi liberado. Nunca exibe a chave, o percentil nem o
texto de erro da API, que pode repetir a chave.
"""
import json
import re
import urllib.error
import urllib.request
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent.parent / "dados" / "privado" / "elsevier.txt"
URL = "https://api.elsevier.com/content/serial/title/issn/03787796?view=CITESCORE"


def ler_chave(arquivo=ARQUIVO):
    if not arquivo.exists():
        raise SystemExit("Arquivo dados/privado/elsevier.txt não encontrado.")
    chave = arquivo.read_text(encoding="utf-8-sig").strip()
    if not re.fullmatch(r"[0-9A-Za-z]{20,64}", chave):
        raise SystemExit("O arquivo deve ter só a chave, em uma linha, sem aspas nem espaços.")
    return chave


def tem_percentil(dado):
    if isinstance(dado, dict):
        return any((k == "percentile" and v not in (None, "")) or tem_percentil(v) for k, v in dado.items())
    if isinstance(dado, list):
        return any(tem_percentil(v) for v in dado)
    return False


def main():
    pedido = urllib.request.Request(URL, headers={"X-ELS-APIKey": ler_chave(), "Accept": "application/json"})
    try:
        with urllib.request.urlopen(pedido, timeout=30) as resposta:
            dado = json.load(resposta)
    except urllib.error.HTTPError as erro:
        motivo = {
            401: "chave recusada ou sem direito a este dado. Tente na rede ou na VPN da UnB.",
            403: "acesso não liberado para esta chave. Tente na rede ou na VPN da UnB.",
            429: "limite de consultas atingido. Tente mais tarde.",
        }.get(erro.code, "erro inesperado da API.")
        raise SystemExit(f"NÃO LIBERADO (HTTP {erro.code}): {motivo}")
    except (urllib.error.URLError, TimeoutError):
        raise SystemExit("SEM CONEXÃO com a API da Elsevier.")
    if tem_percentil(dado):
        print("LIBERADO: a chave funciona e a API devolve o percentil.")
    else:
        print("PARCIAL: a chave funciona, mas a resposta veio sem percentil.")


if __name__ == "__main__":
    main()
