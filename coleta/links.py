"""Busca no OpenAlex (dados CC0) o site oficial das revistas do site, testa os endereços e grava dados/links.csv.

Endereços corrigidos à mão ficam em dados/links-manuais.csv e têm prioridade.

Situação:
  ok          a página cita o nome ou o ISSN da revista
  editora     o site recusa robôs ou monta a página por script, mas é de editora conhecida
  conferir    respondeu sem citar a revista, ou recusou o acesso; não entra no site
  falhou      não respondeu; não entra no site
"""
import csv
import json
import re
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DADOS = Path(__file__).resolve().parent.parent / "dados"
API = "https://api.openalex.org/sources"
LOTE = 40
EDITORAS = ("elsevier.com", "sciencedirect.com", "springer.com", "wiley.com", "ieee.org", "tandfonline.com", "hindawi.com", "sagepub.com",
            "iop.org", "mdpi.com", "frontiersin.org", "computer.org", "comsoc.org", "degruyter.com", "siam.org", "nature.com", "acm.org",
            "cambridge.org", "aip.org", "spiedigitallibrary.org", "scielo.br", "inderscience.com", "optica.org", "asme.org", "liebertpub.com",
            "worldscientific.com", "aiaa.org", "emerald.com", "nowpublishers.com", "jmir.org", "edpsciences.org", "mit.edu", "annualreviews.org",
            "rsc.org", "scirp.org", "peerj.com", "igi-global.com", "jpier.org", "ieee-pes.org", "set.org.br", "utb.edu.co", "aemjournal.org")
AGENTE = {"User-Agent": "Mozilla/5.0 (compatible; verificador-de-links)"}


def ler(nome):
    with open(DADOS / nome, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def revistas_do_site():
    curadas = {c["issn"] for c in ler("curadoria-prototipo.csv")}
    aderentes = {a["ISSN"] for a in ler("aderentes.csv")}
    return [r["ISSN"].split(", ") for r in ler("revistas.csv") if r["ISSN"] in aderentes or curadas & set(r["ISSN"].split(", "))]


def openalex(issns):
    q = urllib.parse.urlencode({"filter": "issn:" + "|".join(issns), "per-page": 100, "select": "display_name,issn,homepage_url,works_count"})
    with urllib.request.urlopen(urllib.request.Request(f"{API}?{q}", headers=AGENTE), timeout=30) as r:
        return json.load(r)["results"]


def palavras(texto):
    texto = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode().lower()
    return set(re.findall(r"[a-z]{4,}", texto))


def testar(item):
    url, nome, issns = item
    host = urllib.parse.urlparse(url).netloc.lower()
    conhecida = any(host == e or host.endswith("." + e) for e in EDITORAS)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=10) as r:
            texto = r.read(400_000).decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        return "falhou" if e.code in (404, 410) else "editora" if conhecida else "conferir"
    except Exception:
        return "falhou"
    alvo = palavras(re.sub(r"\(.*?\)", "", nome))
    if any(i in texto for i in issns) or (alvo and alvo <= palavras(texto)):
        return "ok"
    return "editora" if conhecida else "conferir"


def main():
    revistas = revistas_do_site()
    todos = [i for r in revistas for i in r]
    fontes = {}
    for n in range(0, len(todos), LOTE):
        for s in openalex(todos[n:n + LOTE]):
            for i in s.get("issn") or []:
                if s.get("homepage_url") and s["works_count"] >= fontes.get(i, {"works_count": -1})["works_count"]:
                    fontes[i] = s
    manuais = {m["ISSN"]: m["Site"] for m in ler("links-manuais.csv")}
    nomes = {r["ISSN"].split(", ")[0]: r["Revista"] for r in ler("revistas.csv")}
    itens = []
    for r in revistas:
        s = next((fontes[i] for i in r if i in fontes), None)
        url = manuais.get(r[0]) or (s and s["homepage_url"].strip())
        if url:
            itens.append((url, nomes[r[0]], r))
    print(f"{len(revistas)} revistas, {len(itens)} com endereço", flush=True)
    with ThreadPoolExecutor(24) as ex:
        situacao = list(ex.map(testar, itens))
    # Segunda tentativa, com menos conexões: servidor lento não derruba um link bom.
    refazer = [n for n, s in enumerate(situacao) if s in ("falhou", "conferir")]
    with ThreadPoolExecutor(6) as ex:
        for n, s in zip(refazer, ex.map(testar, [itens[n] for n in refazer])):
            situacao[n] = s
    with open(DADOS / "links.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["ISSN", "Revista", "Site", "Situação", "Origem"])
        w.writerows(sorted((r[0], nome, url, sit, "manual" if r[0] in manuais else "OpenAlex") for (url, nome, r), sit in zip(itens, situacao)))
    print(Counter(situacao))


if __name__ == "__main__":
    sys.exit(main())
