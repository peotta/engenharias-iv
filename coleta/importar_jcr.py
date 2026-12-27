"""Importa os CSV exportados à mão do Journal Citation Reports. Uso: python coleta/importar_jcr.py

Lê todos os CSV de dados/privado/jcr/ e grava dados/privado/percentis-jcr.json, fora do repositório.
Revista em mais de uma categoria fica com o maior percentil e o melhor quartil.
Com dados/privado/issn-alternativos.csv (colunas ISSN e Outros ISSN), liga revistas que o JCR lista com outro ISSN.
O que já foi importado continua valendo, mesmo que o CSV de origem saia da pasta.
Na tela aparecem só contagens: os dados são licenciados.
"""
import csv
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / "dados" / "privado" / "jcr"
SAIDA = RAIZ / "dados" / "privado" / "percentis-jcr.json"
ALTERNATIVOS = RAIZ / "dados" / "privado" / "issn-alternativos.csv"
LIMITE = 600


def numero(texto):
    """Converte '1,234.5' ou '66.5 %'. Devolve None para vazio, 'N/A' e '<0.1'."""
    try:
        return float(texto.replace(",", "").replace("%", "").strip())
    except ValueError:
        return None


def ler_csv(texto):
    """Devolve (ano, tem_percentil, linhas), com cada linha como dicionário de issns, fator, percentil e quartil."""
    linhas = list(csv.reader(texto.splitlines()))
    topo = next((n for n, l in enumerate(linhas) if "ISSN" in l and "eISSN" in l), None)
    if topo is None:
        raise ValueError("cabeçalho com ISSN e eISSN não encontrado")
    col = {c.strip(): n for n, c in enumerate(linhas[topo]) if c.strip()}
    fator = next((c for c in col if re.fullmatch(r"\d{4} JIF", c)), None)
    if not fator:
        raise ValueError("coluna do fator de impacto (JIF) não encontrada")
    saida = []
    for l in linhas[topo + 1:]:
        if len(l) < len(col):
            continue
        issns = [l[col[c]].strip().upper() for c in ("ISSN", "eISSN")]
        issns = [i for i in issns if re.fullmatch(r"\d{4}-\d{3}[\dX]", i)]
        quartil = l[col["JIF Quartile"]].strip() if "JIF Quartile" in col else ""
        if issns:
            saida.append({"issns": issns, "fator": numero(l[col[fator]]),
                          "percentil": numero(l[col["JIF Percentile"]]) if "JIF Percentile" in col else None,
                          "quartil": quartil if re.fullmatch(r"Q[1-4]", quartil) else None})
    return int(fator[:4]), "JIF Percentile" in col, saida


def juntar(arquivos):
    """Une os arquivos por ISSN. O ano mais recente prevalece."""
    dados = {}
    for ano, _, linhas in sorted(arquivos, key=lambda a: a[0]):
        for l in linhas:
            for i in l["issns"]:
                d = dados.get(i)
                if not d or d["ano"] < ano:
                    d = dados[i] = {"jcr": None, "fator": None, "quartil": None, "ano": ano}
                if l["percentil"] is not None:
                    d["jcr"] = max(l["percentil"], d["jcr"] or 0)
                if l["fator"] is not None:
                    d["fator"] = l["fator"]
                if l["quartil"]:
                    d["quartil"] = min(l["quartil"], d["quartil"] or "Q9")
    return dados


def acumular(antigos, novos):
    """Mantém o que já foi importado. O novo substitui se for do mesmo ano ou mais recente e tiver percentil."""
    saida = dict(antigos)
    for i, n in novos.items():
        a = saida.get(i)
        if not a or (n["ano"] >= a["ano"] and (n["jcr"] is not None or a["jcr"] is None)):
            saida[i] = n
    return saida


def ligar(dados, alternativos):
    """Copia o registro achado em outro ISSN da mesma revista para os ISSN usados no site."""
    for issns, outros in alternativos:
        achado = next((dados[i] for i in outros if i in dados), None)
        if achado and not any(i in dados for i in issns):
            dados.update({i: achado for i in issns})
    return dados


def main():
    arquivos = []
    for p in sorted(PASTA.glob("*.csv")):
        try:
            lido = ler_csv(p.read_text(encoding="utf-8-sig", errors="replace"))
        except ValueError as e:
            print(f"{p.name}: ignorado, {e}")
            continue
        revistas = len({l["issns"][0] for l in lido[2]})
        print(f"{p.name}: {revistas} revistas, ano {lido[0]}")
        if not lido[1]:
            print("  AVISO: sem a coluna JIF Percentile. Marque-a em Customize e exporte de novo.")
        if revistas >= LIMITE - 10:
            print("  AVISO: perto do limite de 600 do JCR. Filtre por uma categoria para não perder revistas.")
        arquivos.append(lido)
    if not arquivos:
        return f"Nenhum CSV do JCR em {PASTA}"
    antigos = json.loads(SAIDA.read_text(encoding="utf-8")) if SAIDA.exists() else {}
    dados = acumular(antigos, juntar(arquivos))
    if ALTERNATIVOS.exists():
        with open(ALTERNATIVOS, encoding="utf-8-sig", newline="") as f:
            ligar(dados, [(l["ISSN"].split(", "), l["Outros ISSN"].split(", ")) for l in csv.DictReader(f, delimiter=";")])
    SAIDA.write_text(json.dumps(dados), encoding="utf-8")
    print(f"{len(dados)} ISSN gravados em {SAIDA.relative_to(RAIZ)}, {sum(d['jcr'] is not None for d in dados.values())} com percentil")


if __name__ == "__main__":
    sys.exit(main())
