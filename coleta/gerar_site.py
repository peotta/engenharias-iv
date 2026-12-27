"""Junta dados, curadoria e regras em site/src/generated/dados.json.

Os percentis são opcionais e lidos de dados/privado/percentis.json (fora do repositório):
{"issn": {"scopus": 90.0, "jcr": 80.0}, ...}. Sem o arquivo, ou com a opção --publico, o site sai sem percentis.
"""
import csv
import json
import sys
from dataclasses import asdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ))
from regras.area14 import CORTES, INTERPRETACOES, classificar  # noqa: E402


def ler(nome):
    with open(RAIZ / "dados" / nome, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def main():
    arq = RAIZ / "dados" / "privado" / "percentis.json"
    percentis = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() and "--publico" not in sys.argv else {}
    por_issn = {i: r for r in ler("revistas.csv") for i in r["ISSN"].split(", ")}
    saida, faltam = [], []
    for c in ler("curadoria-prototipo.csv"):
        r = por_issn.get(c["issn"])
        if not r:
            faltam.append(c["issn"])
            continue
        p = next((percentis[i] for i in r["ISSN"].split(", ") if i in percentis), {})
        aderente = {"sim": True, "nao": False}.get(c["aderente"])
        res = classificar(scopus=p.get("scopus"), jcr=p.get("jcr"), sociedade=c["sociedade"] or None,
                          base_nacional=c["base_nacional"] or None, area_afim=c["area_afim"] == "sim", aderente=aderente)
        saida.append({
            "id": c["issn"], "nome": NOMES.get(c["issn"], r["Revista"]), "issn": r["ISSN"].split(", "), "subarea": c["subarea"],
            "sociedade": c["sociedade"], "aderente": aderente,
            "registros": int(r["Registros"]), "distintos": int(r["Artigos distintos"]), "programas": int(r["Programas"]),
            "brasil": int(r["Registros no Brasil (todas as áreas)"]), "anos": {a: int(r[a]) for a in ("2021", "2022", "2023", "2024")},
            "estratoA": res.estrato_a, "estratoE": res.estrato_e, "passos": [asdict(x) for x in res.passos], "alertas": res.alertas,
        })
    if faltam:
        raise SystemExit(f"ISSN da curadoria ausente em revistas.csv: {', '.join(faltam)}")
    destino = RAIZ / "site" / "src" / "generated" / "dados.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps({"cortes": CORTES, "interpretacoes": INTERPRETACOES, "comPercentis": bool(percentis), "revistas": saida}, ensure_ascii=False), encoding="utf-8")
    print(f"{len(saida)} revistas, {sum(1 for s in saida if s['estratoA'])} com percentil")


# Grafia corrigida de nomes que vêm em maiúsculas da base da CAPES.
NOMES = {"1414-8862": "Eletrônica de Potência", "1980-6604": "Journal of Communication and Information Systems"}

if __name__ == "__main__":
    main()
