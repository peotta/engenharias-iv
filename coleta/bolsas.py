"""Lê no currículo Lattes a bolsa de produtividade vigente de cada docente com link e grava dados/bolsas-cnpq.csv.

Uso: python coleta/bolsas.py leitura.json
leitura.json guarda o que já foi lido. Para atualizar as bolsas, começar com um arquivo novo.
Só entram as bolsas de produtividade: PQ (pesquisa, com a Sênior) e DT (desenvolvimento tecnológico).
Quem não tem link do Lattes é conferido à mão na lista Bolsas em Curso do CNPq, por nome e instituição, e essas linhas são mantidas.
O selo de bolsista do currículo é posto pelo CNPq, não pelo docente. Pode ser interrompido e retomado: só consulta o que falta.
"""
import csv
import json
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from coleta.lattes import CONSULTA  # noqa: E402
from coleta.programas_detalhes import DADOS, gravar  # noqa: E402


def nivel(categoria):
    """Nível da bolsa. As bolsas em parceria com fundações estaduais trazem o nível no fim de um texto."""
    achado = re.search(r"(?:^|N[ií]vel )(SR|1[A-D]|[ABC2])$", categoria.strip())
    return achado[1] if achado else ""


def bolsa(codigo):
    """[modalidade, categoria], lista vazia quando não há bolsa e None quando a consulta falha."""
    pedido = urllib.request.Request(CONSULTA.format(codigo), headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
    for espera in (2, 0):
        try:
            with urllib.request.urlopen(pedido, timeout=20) as r:
                b = json.loads(json.load(r)["cvdoc"]).get("BOLSA")
            return [b.get("codModalidade", ""), b.get("codCategoria", "")] if b else []
        except (OSError, KeyError, ValueError):
            time.sleep(espera)
    return None


def main(saida):
    arq = Path(saida)
    lidas = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else {}
    nomes = {}
    for nome in ("professores-lattes.csv", "professores-incluidos.csv"):
        with open(DADOS / nome, encoding="utf-8") as f:
            nomes.update({x["Lattes"]: x["Professor"] for x in csv.DictReader(f) if x["Lattes"]})
    falta = sorted(set(nomes) - set(lidas))
    with ThreadPoolExecutor(5) as ex:
        for i in range(0, len(falta), 100):
            lote = falta[i:i + 100]
            lidas.update({c: b for c, b in zip(lote, ex.map(bolsa, lote)) if b is not None})
            arq.write_text(json.dumps(lidas), encoding="utf-8")
    linhas = [{"Professor": nomes[c], "Lattes": c, "Modalidade": b[0], "Nível": nivel(b[1]), "Fonte": "currículo Lattes"}
              for c, b in lidas.items() if c in nomes and b and b[0] in ("PQ", "DT")]
    destino = DADOS / "bolsas-cnpq.csv"
    if destino.exists():
        with open(destino, encoding="utf-8") as f:
            linhas += [x for x in csv.DictReader(f) if not x["Lattes"]]
    gravar(destino.name, sorted(linhas, key=lambda x: (x["Professor"], x["Lattes"])))
    print(f"{len(lidas)} de {len(nomes)} currículos lidos; {len(linhas)} docentes com bolsa de produtividade")


if __name__ == "__main__":
    main(*sys.argv[1:])
