"""Conta em quais revistas cada programa publicou entre 2021 e 2024 e grava dados/programas-revistas.csv.

Uso: python coleta/programas_revistas.py art14.json
O arquivo é gerado por filtrar.py, com os artigos dos programas da área nos dados abertos da CAPES.
Os ISSN são agrupados como em dados/revistas.csv, e a soma por revista tem de bater com as colunas Registros e de cada ano de lá.
"""
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"
ANOS = ("2021", "2022", "2023", "2024")
ISSN = re.compile(r"\d{4}-\d{3}[\dX]", re.I)


def contar(artigos, revistas):
    """Devolve {(código do programa, posição da revista): registros por ano} e quantos artigos ficaram sem revista."""
    grupo = {i.upper(): n for n, r in enumerate(revistas) for i in ISSN.findall(r["ISSN"])}
    conta, sem = {}, 0
    for a in artigos:
        n = grupo.get(a["CD_IDENTIFICADOR_VEICULO"].strip().upper())
        if n is None:
            sem += 1
        else:
            conta.setdefault((a["CD_PROGRAMA_IES"], n), Counter())[a["AN_BASE"]] += 1
    return conta, sem


def main(origem):
    with open(DADOS / "revistas.csv", encoding="utf-8-sig") as f:
        revistas = list(csv.DictReader(f))
    artigos = json.loads(Path(origem).read_text(encoding="utf-8"))
    conta, sem = contar(artigos, revistas)
    soma = [Counter() for _ in revistas]
    for (_, n), v in conta.items():
        soma[n].update(v)
    erradas = [r["Revista"] for n, r in enumerate(revistas) if soma[n].total() != int(r["Registros"]) or any(soma[n][a] != int(r[a]) for a in ANOS)]
    print(len(artigos), "artigos,", len(conta), "pares,", sem, "sem revista,", len(erradas), "revistas com soma diferente", erradas[:8])
    with open(DADOS / "programas-revistas.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Código", "ISSN", "Revista", "Registros", *ANOS])
        for (c, n), v in sorted(conta.items(), key=lambda x: (x[0][0], -x[1].total(), x[0][1])):
            w.writerow([c, ISSN.search(revistas[n]["ISSN"])[0].upper(), revistas[n]["Revista"], v.total(), *(v[a] for a in ANOS)])


if __name__ == "__main__":
    main(sys.argv[1])
