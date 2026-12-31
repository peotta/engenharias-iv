"""Confirma o currículo Lattes dos docentes permanentes e grava dados/professores-lattes.csv.

Uso: python coleta/lattes.py candidatos.csv titulares.json
candidatos.csv tem Código, Página e Lattes: os códigos de 16 dígitos citados nas páginas oficiais de cada programa.
titulares.json guarda o nome do titular de cada currículo, lido na Plataforma Lattes. O que faltar é consultado, um pedido por currículo.
Um currículo só entra quando:
1. foi citado em página do programa em que o professor é permanente;
2. o nome completo do titular é igual ao da CAPES (só se ignoram acento, maiúscula, pontuação e "Jr" por "Junior");
3. não há outro currículo possível para o mesmo professor, nem outro professor com o mesmo currículo.
Na dúvida, o professor fica sem link.
As linhas com Conferência "vínculo no currículo" foram incluídas à parte, em 31/12/2026, e são mantidas: ver coleta/README.md.
"""
import csv
import json
import re
import sys
import time
import urllib.error
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from coleta.professores import simples  # noqa: E402
from coleta.programas_detalhes import DADOS, gravar  # noqa: E402

CONSULTA = "https://busca-cv-lattes-api.cnpq.br/busca-textual-api/v1/busca-curriculo/cv/{}/estrutura"


def chave(nome):
    return re.sub(r" jr$", " junior", " ".join(re.sub(r"[^a-z]+", " ", simples(nome)).split()))


def titular(codigo):
    """Nome no currículo. Vazio quando o currículo não existe; None quando a consulta falha."""
    pedido = urllib.request.Request(CONSULTA.format(codigo), headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(pedido, timeout=15) as r:
            doc = json.loads(json.load(r)["cvdoc"])
        return doc["DADOS-GERAIS"]["NOME-COMPLETO"] if doc.get("NUMERO-IDENTIFICADOR", codigo) == codigo else ""
    except urllib.error.HTTPError as e:
        return "" if e.code == 404 else None
    except (OSError, KeyError, ValueError):
        return None


def confirmar(professores, candidatos, titulares):
    """(Nº do professor) -> (código Lattes, página), só para os casos sem dúvida."""
    citados = defaultdict(dict)
    for c in candidatos:
        nome = titulares.get(c["Lattes"])
        if nome:
            citados[c["Código"], chave(nome)].setdefault(c["Lattes"], c["Página"])
    homonimos = defaultdict(set)
    for p in professores:
        homonimos[p["Código"], chave(p["Professor"])].add(p["Nº"])
    achados, donos = defaultdict(dict), defaultdict(set)
    for p in professores:
        k = p["Código"], chave(p["Professor"])
        for codigo, pagina in citados.get(k, {}).items():
            achados[p["Nº"]].setdefault(codigo, pagina)
            donos[codigo] |= homonimos[k]
    return {n: next(iter(v.items())) for n, v in achados.items() if len(v) == 1 and len(donos[next(iter(v))]) == 1}


def main(arq_candidatos, arq_titulares):
    with open(arq_candidatos, encoding="utf-8") as f:
        candidatos = list(csv.DictReader(f))
    with open(DADOS / "professores.csv", encoding="utf-8") as f:
        professores = list(csv.DictReader(f))
    arq = Path(arq_titulares)
    titulares = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else {}
    falta, fim = sorted({c["Lattes"] for c in candidatos} - set(titulares)), time.time() + 600
    with ThreadPoolExecutor(4) as ex:
        for codigo, nome in zip(falta, ex.map(lambda c: titular(c) if time.time() < fim else None, falta)):
            if nome is not None:
                titulares[codigo] = nome
    arq.write_text(json.dumps(titulares, ensure_ascii=False), encoding="utf-8")
    achados, vistos, linhas = confirmar(professores, candidatos, titulares), set(), []
    for p in professores:
        if p["Nº"] in achados and p["Nº"] not in vistos:
            vistos.add(p["Nº"])
            codigo, pagina = achados[p["Nº"]]
            linhas.append({"Nº": p["Nº"], "Professor": p["Professor"], "Lattes": codigo, "Página": pagina, "Conferência": "página do programa"})
    usados = {x["Lattes"] for x in linhas}
    with open(DADOS / "professores-lattes.csv", encoding="utf-8") as f:
        linhas += [x for x in csv.DictReader(f) if x["Conferência"].startswith("vínculo no currículo") and x["Nº"] not in vistos and x["Lattes"] not in usados]
    linhas.sort(key=lambda x: int(x["Nº"]))
    gravar("professores-lattes.csv", linhas)
    print(f"{len(linhas)} de {len({p['Nº'] for p in professores})} professores com Lattes confirmado; {sum(c not in titulares for c in falta)} currículos sem resposta")


if __name__ == "__main__":
    main(*sys.argv[1:])
