"""Lê a planilha oficial do resultado da Avaliação Quadrienal 2025 (CAPES) e grava dados/notas-quadrienal-2025.csv.

Uso: python coleta/notas.py planilha.xlsx
Baixar a planilha em:
https://www.gov.br/capes/pt-br/acesso-a-informacao/acoes-e-programas/avaliacao/avaliacao-quadrienal/resultado-da-avaliacao-quadrienal-2021-2024

A nota anterior e a UF vêm de dados/programas.csv (dados abertos da CAPES, 2021 a 2024).
"""
import csv
import re
import sys
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"
AREA = "ENGENHARIAS IV"
NIVEIS = {"ME": "Mestrado", "DO": "Doutorado", "ME/DO": "Mestrado e doutorado", "MP": "Mestrado profissional",
          "DP": "Doutorado profissional", "MP/DP": "Mestrado e doutorado profissional"}
MINUSCULAS = {"de", "do", "da", "dos", "das", "e"}
SIGLAS = {"(ufsj": "(UFSJ", "cefet-mg)": "CEFET-MG)", "(ppgese)": "(PPGESE)", "pe": "Padre", "abc": "ABC", "eletrica": "Elétrica"}


def titulo(texto):
    """Põe em caixa de título o que a planilha traz em maiúsculas ou misturado."""
    palavras = re.sub(r"\s+", " ", texto.strip()).lower().split(" ")
    return " ".join(SIGLAS.get(p) or (p if n and p in MINUSCULAS else "-".join(x[:1].upper() + x[1:] for x in p.split("-")))
                    for n, p in enumerate(palavras))


def sigla(texto):
    """Escreve o nome da cidade em caixa de título: USP-SÃO CARLOS vira USP-São Carlos. UF de duas letras fica como está."""
    base, _, resto = texto.strip().partition("-")
    base = {"UNB": "UnB", "UFSCAR": "UFSCar", "MACKENZIE": "Mackenzie"}.get(base, base)
    return f"{base}-{resto if len(resto) == 2 else titulo(resto)}" if resto else base


def montar(linhas, programas):
    """Uma linha por programa da área. O asterisco do código indica forma associativa."""
    saida = []
    for r in linhas:
        if str(r[0] or "").strip().upper() != AREA:
            continue
        codigo = str(r[3]).strip()
        limpo = codigo.rstrip("* ")
        p = programas[limpo]
        saida.append({"Código": limpo, "Programa": titulo(r[4]), "Sigla": sigla(r[1]), "Instituição": titulo(r[2]).removesuffix(" - Unifei"), "UF": p["UF"],
                      "Nível": NIVEIS[r[5].strip()], "Associativo": "sim" if codigo.endswith("*") else "",
                      "Nota anterior": p["Conceito"], "Nota": int(r[8])})
    return sorted(saida, key=lambda x: (-x["Nota"], x["Sigla"], x["Programa"], x["Código"]))


def main(caminho):
    import openpyxl
    folha = openpyxl.load_workbook(caminho, read_only=True).worksheets[0]
    with open(DADOS / "programas.csv", encoding="utf-8", newline="") as f:
        programas = {p["Código"]: p for p in csv.DictReader(f)}
    saida = montar(folha.iter_rows(values_only=True), programas)
    with open(DADOS / "notas-quadrienal-2025.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, saida[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(saida)
    print(f"{len(saida)} programas")


if __name__ == "__main__":
    main(sys.argv[1])
