"""Cruza a lista de periódicos aderentes à área com dados/revistas.csv e grava dados/aderentes.csv.

Uso: pdftotext -enc UTF-8 -layout lista.pdf lista.txt; python coleta/aderentes.py lista.txt
Fonte: "Periódicos aderentes considerados na avaliação 2025", publicada no site do PPEE/UnB.
Casa por ISSN e, quando não há, pelo título idêntico (a lista às vezes traz só o ISSN eletrônico).
"""
import csv
import re
import sys
import unicodedata
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"
ISSN = re.compile(r"\b\d{4}-\d{3}[\dX]\b")


def chave(titulo):
    t = unicodedata.normalize("NFD", titulo).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\((online|print|impresso|dordrecht\. online)\)", " ", t).replace("&", " and ")
    return " ".join(re.findall(r"[a-z0-9]+", t))


def main():
    with open(DADOS / "revistas.csv", encoding="utf-8", newline="") as f:
        base = list(csv.DictReader(f))
    por_issn = {i: r for r in base for i in r["ISSN"].split(", ")}
    por_titulo = {}
    for r in base:
        por_titulo.setdefault(chave(r["Revista"]), []).append(r)
    achadas, sem_par = {}, []
    for linha in Path(sys.argv[1]).read_text(encoding="utf-8").splitlines():
        if not re.match(r"\s*\d{4}-\d{3}[\dX]", linha):
            continue
        issns = ISSN.findall(linha)
        titulo = re.sub(r"^[\s;]+|\s+$", "", ISSN.sub("", linha))
        r, modo = next((por_issn[i] for i in issns if i in por_issn), None), "ISSN"
        if not r and len(iguais := por_titulo.get(chave(titulo), [])) == 1:
            r, modo = iguais[0], "título"
        if r:
            achadas.setdefault(r["ISSN"], (r["Revista"], modo))
        else:
            sem_par.append(f"{issns[0]} {titulo}")
    with open(DADOS / "aderentes.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["ISSN", "Revista", "Casamento"])
        w.writerows((i, n, m) for i, (n, m) in sorted(achadas.items()))
    print(f"{len(achadas)} revistas aderentes, {sum(m == 'título' for _, m in achadas.values())} casadas pelo título")
    print("Sem par:", *sem_par, sep="\n  ")


if __name__ == "__main__":
    main()
