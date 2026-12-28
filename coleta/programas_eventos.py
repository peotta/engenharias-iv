"""Conta em quais eventos cada programa publicou entre 2021 e 2024 e grava dados/programas-eventos.csv.

Uso: python coleta/programas_eventos.py ev.json
O arquivo é gerado por eventos.py, com o mesmo agrupamento de nomes de dados/eventos.csv.
A soma por evento tem de bater com as colunas Registros e Programas de lá.
"""
import csv
import json
import sys
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"


def contar(grupos, eventos):
    """Devolve [(código do programa, evento, registros)]. Os grupos vêm na ordem de eventos.csv, sem o de nome não identificável."""
    grupos = [g for g in grupos if g["g"] != "A:"]
    if len(grupos) != len(eventos):
        raise SystemExit(f"{len(grupos)} grupos e {len(eventos)} eventos em eventos.csv")
    saida = []
    for g, e in zip(grupos, eventos):
        if (g["sigla"] or "", g["reg"], len(g["porprog"])) != (e["Sigla"], int(e["Registros"]), int(e["Programas"])):
            raise SystemExit(f"Evento {e['Nº']} não confere: {e['Sigla']} {e['Evento']}")
        saida += [(c, e, n) for c, n in g["porprog"].items()]
    return saida


def main(origem):
    with open(DADOS / "eventos.csv", encoding="utf-8", newline="") as f:
        eventos = list(csv.DictReader(f))
    pares = contar(json.loads(Path(origem).read_text(encoding="utf-8"))["R"], eventos)
    print(len(pares), "pares,", sum(n for *_, n in pares), "registros,", len({c for c, *_ in pares}), "programas")
    with open(DADOS / "programas-eventos.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Código", "Nº do evento", "Registros"])
        for c, e, n in sorted(pares, key=lambda x: (x[0], -x[2], int(x[1]["Nº"]))):
            w.writerow([c, e["Nº"], n])


if __name__ == "__main__":
    main(sys.argv[1])
