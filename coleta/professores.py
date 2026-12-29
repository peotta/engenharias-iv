"""Lista os docentes permanentes de cada programa em 2024, com bolsa de produtividade e linhas de pesquisa.

Uso: python coleta/professores.py pasta
A pasta tem docentes2024.csv, membros2024.csv e projetos2024.csv, baixados de https://dadosabertos.capes.gov.br
(conjuntos "2021 a 2024" de Docentes, Membros de Projetos e Projetos).
A linha de pesquisa é a dos projetos de que o docente participa naquele programa. A base não informa a linha de outra forma.
Só saem nome, programa, bolsa e linhas. Documento, nascimento, nacionalidade e código da pessoa nunca saem da pasta de origem.
Quem pedir para sair entra em dados/privado/professores-retirados.txt, um nome por linha, e não é gravado.
"""
import csv
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from coleta.notas import titulo  # noqa: E402
from coleta.programas_detalhes import DADOS, gravar, linha  # noqa: E402


def simples(nome):
    """Sem acento e em minúsculas, para comparar nomes."""
    return " ".join(unicodedata.normalize("NFD", nome).encode("ascii", "ignore").decode().lower().split())


def main(pasta):
    csv.field_size_limit(10**8)
    with open(DADOS / "notas-quadrienal-2025.csv", encoding="utf-8-sig") as f:
        codigos = [r["Código"] for r in csv.DictReader(f)]
    # A base grafa os nomes sem acento. O acento só entra quando a página da instituição traz o mesmo nome completo.
    with open(DADOS / "programas-sites.csv", encoding="utf-8") as f:
        acentuados = {simples(r["Coordenação"]): r["Coordenação"] for r in csv.DictReader(f) if r["Coordenação"]}
    arq = DADOS / "privado" / "professores-retirados.txt"
    retirados = {simples(n) for n in arq.read_text(encoding="utf-8").splitlines() if n.strip()} if arq.exists() else set()

    def ler(nome):
        with open(Path(pasta) / nome, encoding="latin1", newline="") as f:
            yield from csv.DictReader(f, delimiter=";")

    projetos = {r["ID_PROJETO"]: (r["CD_PROGRAMA_IES"], linha(r["NM_LINHA_PESQUISA"])) for r in ler("projetos2024.csv") if r["CD_PROGRAMA_IES"] in codigos}
    linhas = defaultdict(set)
    for r in ler("membros2024.csv"):
        if r["DS_TIPO_MEMBRO"] == "DOCENTE" and r["ID_PROJETO"] in projetos:
            codigo, nome = projetos[r["ID_PROJETO"]]
            if nome and nome != "Projeto isolado":
                linhas[codigo, r["ID_PESSOA"]].add(nome)

    pessoas = defaultdict(list)
    for r in ler("docentes2024.csv"):
        if r["CD_PROGRAMA_IES"] in codigos and r["DS_CATEGORIA_DOCENTE"] == "PERMANENTE" and simples(r["NM_DOCENTE"]) not in retirados:
            pessoas[r["ID_PESSOA"]].append(r)
    saida = []
    # O número junta os programas da mesma pessoa, sem publicar o código dela na CAPES.
    for n, (pessoa, vinculos) in enumerate(sorted(pessoas.items(), key=lambda x: (simples(x[1][0]["NM_DOCENTE"]), x[0])), 1):
        for r in sorted(vinculos, key=lambda r: codigos.index(r["CD_PROGRAMA_IES"])):
            nome = acentuados.get(simples(r["NM_DOCENTE"])) or titulo(r["NM_DOCENTE"])
            bolsa = r["CD_CAT_BOLSA_PRODUTIVIDADE"]
            saida.append({"Nº": n, "Professor": nome, "Código": r["CD_PROGRAMA_IES"], "Bolsa": "" if bolsa == "NA" else bolsa,
                          "Linhas de pesquisa": " | ".join(sorted(linhas[r["CD_PROGRAMA_IES"], pessoa], key=simples))})
    gravar("professores.csv", saida)
    print(len(pessoas), "professores,", len(saida), "vínculos,", sum(1 for x in saida if x["Linhas de pesquisa"]), "com linha")


if __name__ == "__main__":
    main(sys.argv[1])
