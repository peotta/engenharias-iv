"""Exporta a planilha consolidada para os CSV de dados/. Uso: python coleta/exportar_csv.py planilha.xlsx"""
import csv
import sys
from pathlib import Path

from openpyxl import load_workbook

DADOS = Path(__file__).resolve().parent.parent / "dados"
livro = load_workbook(sys.argv[1], read_only=True)
for aba, nome in (("Revistas", "revistas"), ("Eventos", "eventos"), ("Eventos a revisar", "eventos-a-revisar"), ("Programas", "programas")):
    with open(DADOS / f"{nome}.csv", "w", encoding="utf-8", newline="") as f:
        csv.writer(f, lineterminator="\n").writerows(livro[aba].iter_rows(values_only=True))
    print(nome)
