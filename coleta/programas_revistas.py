"""Conta em quais revistas cada programa publicou entre 2021 e 2024 e grava dados/programas-revistas.csv.

Uso: python coleta/programas_revistas.py art14.json
O arquivo é gerado por filtrar.py, com os artigos dos programas da área nos dados abertos da CAPES.
Os ISSN são agrupados como em dados/revistas.csv, e a soma por revista tem de bater com a coluna Registros de lá.
"""
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"
ISSN = re.compile(r"\d{4}-\d{3}[\dX]", re.I)


def contar(artigos, revistas):
    """Devolve {(código do programa, posição da revista): registros} e quantos artigos ficaram sem revista."""
    grupo = {i.upper(): n for n, r in enumerate(revistas) for i in ISSN.findall(r["ISSN"])}
    conta, sem = Counter(), 0
    for a in artigos:
        n = grupo.get(a["CD_IDENTIFICADOR_VEICULO"].strip().upper())
        if n is None:
            sem += 1
        else:
            conta[a["CD_PROGRAMA_IES"], n] += 1
    return conta, sem


def main(origem):
    with open(DADOS / "revistas.csv", encoding="utf-8-sig") as f:
        revistas = list(csv.DictReader(f))
    artigos = json.loads(Path(origem).read_text(encoding="utf-8"))
    conta, sem = contar(artigos, revistas)
    soma = Counter()
    for (_, n), v in conta.items():
        soma[n] += v
    erradas = [r["Revista"] for n, r in enumerate(revistas) if soma[n] != int(r["Registros"])]
    print(len(artigos), "artigos,", len(conta), "pares,", sem, "sem revista,", len(erradas), "revistas com soma diferente", erradas[:8])
    with open(DADOS / "programas-revistas.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Código", "ISSN", "Revista", "Registros"])
        for (c, n), v in sorted(conta.items(), key=lambda x: (x[0][0], -x[1], x[0][1])):
            w.writerow([c, ISSN.search(revistas[n]["ISSN"])[0].upper(), revistas[n]["Revista"], v])


if __name__ == "__main__":
    main(sys.argv[1])
