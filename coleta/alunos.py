"""Conta, por curso e por ano de 2021 a 2024, os alunos novos, matriculados e titulados e a mediana de meses até o título.

Uso: python coleta/alunos.py pasta
A pasta tem discentes2021.csv a discentes2024.csv, do conjunto "2021 a 2024" de Discentes em https://dadosabertos.capes.gov.br.
Só totais são gravados. Nome, documento e nascimento dos alunos nunca saem da pasta de origem.
Confere 2024 com dados/programas-cursos-2024.csv, de programas_detalhes.py, e para se houver diferença.
"""
import csv
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from coleta.programas_detalhes import DADOS, GRAUS, alunos, gravar  # noqa: E402

ANOS = (2021, 2022, 2023, 2024)
# Mesmo curso, único do programa e iniciado em 2017: a base o chama de mestrado até 2023 e de mestrado profissional em 2024.
ROTULOS = {("41006011013P2", "MESTRADO"): "MESTRADO PROFISSIONAL"}


def main(pasta):
    csv.field_size_limit(10**8)
    with open(DADOS / "programas-cursos-2024.csv", encoding="utf-8") as f:
        cursos = list(csv.DictReader(f))
    codigos, grupos = {c["Código"] for c in cursos}, defaultdict(list)
    for ano in ANOS:
        with open(Path(pasta) / f"discentes{ano}.csv", encoding="latin1", newline="") as f:
            for r in csv.DictReader(f, delimiter=";"):
                codigo, grau = r["CD_PROGRAMA_IES"], r["DS_GRAU_ACADEMICO_DISCENTE"]
                if codigo in codigos:
                    assert r["AN_BASE"] == str(ano), (ano, r["AN_BASE"])
                    grupos[codigo, GRAUS[ROTULOS.get((codigo, grau), grau)], ano].append(r)
    saida = []
    for c in cursos:
        for ano in ANOS:
            registros = grupos.pop((c["Código"], c["Curso"], ano), [])
            if ano < int(c["Início"]):
                assert not registros, (c["Código"], c["Curso"], ano, "alunos antes do início do curso")
                continue
            total = alunos(registros)
            if ano == 2024 and any(str(v) != c[k] for k, v in total.items()):
                raise SystemExit(f"2024 diferente de programas-cursos-2024.csv: {c['Código']} {c['Curso']}")
            saida.append({"Código": c["Código"], "Curso": c["Curso"], "Ano": ano, **total})
    if grupos:
        raise SystemExit(f"alunos sem curso correspondente: {list(grupos)}")
    gravar("programas-alunos.csv", saida)
    print(len(saida), "linhas,", len(cursos), "cursos")


if __name__ == "__main__":
    main(sys.argv[1])
