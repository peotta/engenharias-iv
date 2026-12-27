"""Resume, por programa, os dados abertos da CAPES de 2024: cidade, cursos, linhas de pesquisa, docentes e alunos.

Uso: python coleta/programas_detalhes.py pasta
A pasta tem programas0.csv, cursos0.csv, docentes0.csv, discentes0.csv e projetos3.csv, baixados de
https://dadosabertos.capes.gov.br (conjuntos "2021 a 2024" de Programas, Cursos, Docentes, Discentes e Projetos).
Só totais são gravados. Nome, documento e nascimento de docentes e alunos nunca saem da pasta de origem.
"""
import csv
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from coleta.notas import titulo  # noqa: E402

DADOS = Path(__file__).resolve().parent.parent / "dados"
GRAUS = {"MESTRADO": "Mestrado", "MESTRADO PROFISSIONAL": "Mestrado profissional", "DOUTORADO": "Doutorado"}
MINIMO = 5  # com menos titulados que isso, a mediana de tempo não é gravada

# A base grafa parte das linhas sem acento. Aqui ficam só as palavras encontradas nela.
ACENTOS = dict(p.split(":") for p in """
eletrica:elétrica mos:MOS automacao:automação biologica:biológica biomedica:biomédica ciencia:ciência clinica:clínica computacao:computação comunicacoes:comunicações
contole:controle eletricos:elétricos eletronica:eletrônica eletronicos:eletrônicos energeticos:energéticos fotonica:fotônica grafica:gráfica
informacao:informação instrumentacao:instrumentação medica:médica microeletronica:microeletrônica microondas:micro-ondas moveis:móveis
modulacao:modulação opticas:ópticas optoeletronica:optoeletrônica otimizacao:otimização politicas:políticas potencia:potência propagacao:propagação
quimicas:químicas robotica:robótica telecomunicacoes:telecomunicações telematica:telemática termicas:térmicas trasporte:transporte visao:visão
operacao:operação microsistemas:microssistemas biomedicos:biomédicos milimétricas:milimétricas nanobiomaterias:nanobiomateriais
rf:RF cad:CAD iot:IoT internet:internet &:e
""".split())


def linha(texto):
    """Escreve a área ou a linha como frase, com acento e sem os códigos internos do programa, como (af), LP1_ ou EPCE -."""
    t = re.sub(r"\s+", " ", texto).strip(" .").lower()
    t = re.sub(r"\s*\((aa|ac|ae|af|ag)\)$|^lp\d_|^\d\. |^(epce|ptee|asepi) - ", "", t)
    t = re.sub(r"[^\s,/()-]+", lambda m: ACENTOS.get(m[0], m[0]), t)
    return t[:1].upper() + t[1:]


def gravar(nome, linhas):
    with open(DADOS / nome, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, list(linhas[0]))
        w.writeheader()
        w.writerows(linhas)


def alunos(registros):
    """Conta matriculados, novos e titulados de um curso e calcula a mediana de meses até o título."""
    titulados = [r for r in registros if r["NM_SITUACAO_DISCENTE"] == "TITULADO"]
    meses = [int(r["QT_MES_TITULACAO"]) for r in titulados if r["QT_MES_TITULACAO"].isdigit()]
    return {"Matriculados": sum(r["NM_SITUACAO_DISCENTE"] == "MATRICULADO" for r in registros),
            "Novos": sum(r["ST_INGRESSANTE"] == "SIM" for r in registros), "Titulados": len(titulados),
            "Meses até o título": round(median(meses)) if len(meses) >= MINIMO else ""}


def main(pasta):
    csv.field_size_limit(10**8)
    with open(DADOS / "notas-quadrienal-2025.csv", encoding="utf-8-sig") as f:
        codigos = [r["Código"] for r in csv.DictReader(f)]

    def ler(nome):
        grupos = defaultdict(list)
        with open(Path(pasta) / nome, encoding="latin1", newline="") as f:
            for r in csv.DictReader(f, delimiter=";"):
                if r["CD_PROGRAMA_IES"] in codigos:
                    grupos[r["CD_PROGRAMA_IES"]].append(r)
        return grupos

    programas, cursos, docentes, discentes, projetos = (ler(n) for n in ("programas0.csv", "cursos0.csv", "docentes0.csv", "discentes0.csv", "projetos3.csv"))
    resumo, por_curso, linhas = [], [], []
    for c in codigos:
        p = programas[c][0]
        permanentes = [d for d in docentes[c] if d["DS_CATEGORIA_DOCENTE"] == "PERMANENTE"]
        resumo.append({"Código": c, "Cidade": titulo(p["NM_MUNICIPIO_PROGRAMA_IES"]), "Rede": p["CS_STATUS_JURIDICO"].capitalize(),
                       "Início": p["AN_INICIO_PROGRAMA"], "Docentes permanentes": len(permanentes),
                       "Com bolsa de produtividade": sum(d["CD_CAT_BOLSA_PRODUTIVIDADE"] != "NA" for d in permanentes)})
        for k in sorted(cursos[c], key=lambda k: k["NM_GRAU_CURSO"], reverse=True):
            por_curso.append({"Código": c, "Curso": GRAUS[k["NM_GRAU_CURSO"]], "Início": k["AN_INICIO_PREVISTO"], "Situação": k["DS_SITUACAO_CURSO"].capitalize(),
                              **alunos([d for d in discentes[c] if d["DS_GRAU_ACADEMICO_DISCENTE"] == k["NM_GRAU_CURSO"]])})
        conta = Counter((linha(r["NM_AREA_CONCENTRACAO"]), linha(r["NM_LINHA_PESQUISA"])) for r in projetos[c])
        conta = {k: n for k, n in conta.items() if k[1] and k[1] != "Projeto isolado"}
        for (area, nome), n in sorted(conta.items(), key=lambda x: (x[0][0], -x[1], x[0][1])):
            linhas.append({"Código": c, "Área de concentração": area, "Linha de pesquisa": nome, "Projetos em 2024": n})
    gravar("programas-resumo-2024.csv", resumo)
    gravar("programas-cursos-2024.csv", por_curso)
    gravar("programas-linhas-2024.csv", linhas)
    print(len(resumo), "programas,", len(por_curso), "cursos,", len(linhas), "linhas")


if __name__ == "__main__":
    main(sys.argv[1])
