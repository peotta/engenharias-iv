"""Coleta no Scopus o maior percentil do CiteScore das revistas do site, inclusive as fichas fora da lista de aderentes.

Uso:
    python coleta/percentis_scopus.py            amostra de 5 revistas
    python coleta/percentis_scopus.py --todas    lista completa, retomando de onde parou

Vale o último ano completo do CiteScore e o maior percentil entre as categorias.
Grava só em dados/privado/percentis-scopus.json, fora do repositório. Na tela saem
apenas contagens: nunca a chave, os percentis ou o texto de erro da API.
"""
import csv
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "coleta"))
from gerar_site import fora_da_lista  # noqa: E402
from testar_chave import ler_chave  # noqa: E402

DESTINO = RAIZ / "dados" / "privado" / "percentis-scopus.json"
URL = "https://api.elsevier.com/content/serial/title/issn/{}?view=CITESCORE"
AMOSTRA = 5
INTERVALO = 0.35  # segundos; o limite da API é de 6 consultas por segundo


def lista(v):
    return v if isinstance(v, list) else [] if v is None else [v]


def valores(dado, chave):
    """Todos os valores de uma chave, em qualquer nível da resposta."""
    if isinstance(dado, dict):
        for k, v in dado.items():
            if k == chave:
                yield v
            else:
                yield from valores(v, chave)
    elif isinstance(dado, list):
        for v in dado:
            yield from valores(v, chave)


def extrair(dado):
    """Devolve (ano, maior percentil) do último ano completo, ou None."""
    anos = {}
    for bloco in valores(dado, "citeScoreYearInfo"):
        for info in lista(bloco):
            if str(info.get("@status", "")).lower() != "complete":
                continue
            ps = [float(p) for p in valores(info, "percentile") if p not in (None, "")]
            if ps:
                anos[int(info["@year"])] = max(ps)
    return max(anos.items()) if anos else None


def consultar(issn, chave):
    """Resposta da API, ou None se o ISSN não está no Scopus."""
    pedido = urllib.request.Request(URL.format(issn.replace("-", "")), headers={"X-ELS-APIKey": chave, "Accept": "application/json"})
    for tentativa in range(3):
        try:
            with urllib.request.urlopen(pedido, timeout=30) as resposta:
                return json.load(resposta)
        except urllib.error.HTTPError as erro:
            if erro.code == 404:
                return None
            if erro.code < 500:
                raise SystemExit(f"Coleta interrompida: a API respondeu HTTP {erro.code}. O que já foi coletado está salvo.")
        except (urllib.error.URLError, TimeoutError):
            pass
        time.sleep(2 * (tentativa + 1))
    raise SystemExit("Coleta interrompida: API sem resposta após 3 tentativas. O que já foi coletado está salvo.")


def salvar(feitos):
    temporario = DESTINO.with_suffix(".tmp")
    temporario.write_text(json.dumps(feitos, ensure_ascii=False, indent=1), encoding="utf-8")
    temporario.replace(DESTINO)


def main():
    todas = "--todas" in sys.argv
    with open(RAIZ / "dados" / "revistas.csv", encoding="utf-8", newline="") as f:
        linhas = list(csv.DictReader(f))
    with open(RAIZ / "dados" / "aderentes.csv", encoding="utf-8", newline="") as f:
        aderentes = {a["ISSN"] for a in csv.DictReader(f)}
    aderentes |= set(fora_da_lista())
    revistas = [r["ISSN"].split(", ") for r in linhas if r["ISSN"] in aderentes]
    alvo = revistas if todas else revistas[:AMOSTRA]
    feitos = json.loads(DESTINO.read_text(encoding="utf-8")) if DESTINO.exists() else {}
    chave = ler_chave()
    pendentes = [i for i in alvo if i[0] not in feitos]
    print(f"{len(alvo)} revistas, {len(pendentes)} a consultar.")
    try:
        for n, issns in enumerate(pendentes, 1):
            achado, no_scopus = None, False
            for issn in issns:
                dado = consultar(issn, chave)
                time.sleep(INTERVALO)
                no_scopus = no_scopus or dado is not None
                achado = extrair(dado)
                if achado:
                    break
            feitos[issns[0]] = {"scopus": achado[1] if achado else None, "ano": achado[0] if achado else None, "no_scopus": no_scopus}
            if n % 50 == 0:
                salvar(feitos)
                print(f"  {n} de {len(pendentes)}")
    finally:
        salvar(feitos)
    res = [feitos[i[0]] for i in alvo]
    print(f"Com percentil: {sum(r['scopus'] is not None for r in res)}")
    print(f"No Scopus, sem percentil: {sum(r['no_scopus'] and r['scopus'] is None for r in res)}")
    print(f"Fora do Scopus: {sum(not r['no_scopus'] for r in res)}")
    print(f"Anos usados: {', '.join(map(str, sorted({r['ano'] for r in res if r['ano']}))) or 'nenhum'}")


if __name__ == "__main__":
    main()
