"""Junta revistas aderentes, curadoria e regras em site/src/generated/, um arquivo por parte do site.

Os percentis são opcionais e lidos de dados/privado/percentis.json (fora do repositório):
{"issn": {"scopus": 90.0, "jcr": 80.0}, ...}. Sem o arquivo, ou com a opção --sem-percentis, o site mostra só os ajustes da área.
"""
import csv
import json
import re
import sys
from dataclasses import asdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ))
from coleta.professores import simples  # noqa: E402
from regras.area14 import CORTES, classificar  # noqa: E402


ANO_RECENTE = 2024
MIN_PROGRAMAS = 3  # revista fora da lista de aderentes ganha ficha a partir deste uso


def ler(nome):
    with open(RAIZ / "dados" / nome, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def fora_da_lista():
    """ISSN das revistas fora da lista de aderentes que ganham ficha: usadas por 3 ou mais programas, entre as 10 mais usadas de algum, ou citadas em Cibersegurança."""
    na_lista = {a["ISSN"] for a in ler("aderentes.csv")}
    com_pagina, vistas, citadas = {p["Código"] for p in ler("notas-quadrienal-2025.csv")}, {}, {i["Chave"] for i in ler("ciberseguranca.csv") if i["Tipo"] == "outra revista"}
    for x in ler("programas-revistas.csv"):
        if x["Código"] in com_pagina:
            vistas[x["Código"]] = vistas.get(x["Código"], 0) + 1
            if vistas[x["Código"]] <= 10:
                citadas.add(x["ISSN"])
    saida = []
    for r in ler("revistas.csv"):
        issns = set(r["ISSN"].split(", "))
        if r["ISSN"] not in na_lista and (int(r["Programas"]) >= MIN_PROGRAMAS or issns & citadas):
            saida.append(r["ISSN"])
    return saida


def montar():
    arq = RAIZ / "dados" / "privado" / "percentis.json"
    percentis = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() and "--sem-percentis" not in sys.argv else {}
    scopus = arq.with_name("percentis-scopus.json")
    if scopus.exists() and "--sem-percentis" not in sys.argv:
        for i, p in json.loads(scopus.read_text(encoding="utf-8")).items():
            if p["scopus"] is not None:
                percentis[i] = {**percentis.get(i, {}), "scopus": p["scopus"], "ano": p["ano"]}
    jcr = arq.with_name("percentis-jcr.json")
    if jcr.exists() and "--sem-percentis" not in sys.argv:
        for i, p in json.loads(jcr.read_text(encoding="utf-8")).items():
            percentis[i] = {**percentis.get(i, {}), **{c: p[c] for c in ("jcr", "fator") if p[c] is not None}}
    por_issn = {i: r for r in ler("revistas.csv") for i in r["ISSN"].split(", ")}
    saida, faltam, fora = [], [], []
    com_ficha = set(fora_da_lista())
    aderentes = {a["ISSN"] for a in ler("aderentes.csv")}
    curadoria = {}
    for c in ler("curadoria-prototipo.csv"):
        if c["issn"] in por_issn:
            curadoria[por_issn[c["issn"]]["ISSN"]] = c
        else:
            faltam.append(c["issn"])
    sites = {x["ISSN"]: x["Site"] for x in ler("links.csv") if x["Situação"] in ("ok", "editora")}
    # Títulos que o Scopus deixou de cobrir: gera aviso e não altera o estrato.
    fora_scopus = {x["ISSN"]: {"ano": int(x["Última cobertura"]), "motivo": x["Motivo informado"]} for x in ler("descontinuadas-scopus.csv")}
    # Classificação do site pelo título e escopo: serve ao filtro e não altera o estrato.
    subareas = {i: x["Subárea"] for x in ler("subareas.csv") for i in por_issn.get(x["ISSN"], {"ISSN": x["ISSN"]})["ISSN"].split(", ")}
    vazia = {"subarea": "", "sociedade": "", "base_nacional": "", "area_afim": ""}
    for r in ler("revistas.csv"):
        if r["ISSN"] not in aderentes and r["ISSN"] not in curadoria and r["ISSN"] not in com_ficha:
            continue
        # Fora da lista de aderentes, os ajustes da área não se aplicam: a revista mostra só Q e A.
        c = vazia if r["ISSN"] in com_ficha else curadoria.get(r["ISSN"], vazia)
        ident = c.get("issn") or r["ISSN"].split(", ")[0]
        # Scopus e JCR podem estar sob ISSN diferentes (impresso e eletrônico) da mesma revista.
        p = {}
        for i in r["ISSN"].split(", "):
            p = {**percentis.get(i, {}), **p}
        ajustes = {"sociedade": c["sociedade"] or None, "base_nacional": c["base_nacional"] or None,
                   "area_afim": c["area_afim"] == "sim", "aderente": True if r["ISSN"] in aderentes else None}
        res = classificar(scopus=p.get("scopus"), jcr=p.get("jcr"), **ajustes)
        # Estrato garantido pelos ajustes, usado pelo site quando o visitante digita o percentil.
        piso = classificar(**ajustes).estrato_e
        # Percentil antigo e sem JCR para comparar: a página da revista avisa.
        if p.get("jcr") is None and p.get("ano") and p["ano"] < ANO_RECENTE:
            res.alertas.append(f"O percentil do Scopus é de {p['ano']}. Não há valor mais recente.")
        if r["ISSN"] in com_ficha:
            # Só a posição pelo percentil. O estrato E não é estimado, porque a área pode não considerar a revista aderente.
            res.estrato_e, res.passos = None, res.passos[:1] if res.estrato_a else []
            res.alertas = [a for a in res.alertas if not a.startswith("Sem percentil")]
            if res.estrato_a and p.get("jcr") is None:
                res.alertas.append("O percentil do JCR não foi obtido. Se for maior que o do Scopus, a posição muda.")
        indicadores = {"percentis": {"scopus": p.get("scopus"), "jcr": p.get("jcr"), "fator": p.get("fator")}} if p else {}
        (fora if r["ISSN"] in com_ficha else saida).append({
            **indicadores,
            "id": ident, "nome": NOMES.get(ident) or limpar(r["Revista"]), "issn": r["ISSN"].split(", "), "subarea": c["subarea"] or subareas.get(r["ISSN"].split(", ")[0], ""),
            "foraScopus": next((fora_scopus[i] for i in r["ISSN"].split(", ") if i in fora_scopus), None),
            "site": sites.get(r["ISSN"].split(", ")[0]),
            "sociedade": c["sociedade"], "aderente": ajustes["aderente"], "piso": int(piso[1]) if piso else None,
            "registros": int(r["Registros"]), "distintos": int(r["Artigos distintos"]), "programas": int(r["Programas"]),
            "brasil": int(r["Registros no Brasil (todas as áreas)"]), "anos": {a: int(r[a]) for a in ("2021", "2022", "2023", "2024")},
            "estratoA": res.estrato_a, "estratoE": res.estrato_e, "passos": [asdict(x) for x in res.passos], "alertas": res.alertas,
        })
    if faltam:
        raise SystemExit(f"ISSN da curadoria ausente em revistas.csv: {', '.join(faltam)}")
    # Eventos científicos usados por 5 ou mais programas. Sem estrato: o Documento de Área não traz regra para eles.
    ajustados = {e["sigla"]: e for e in ler("eventos-curadoria.csv")}
    eventos = []
    for e in [e for e in ler("eventos.csv") if e["Tipo"] == "Científico" and int(e["Programas"]) >= 5]:
        c = ajustados[e["Sigla"]]
        eventos.append({"sigla": e["Sigla"], "nome": c["nome"] or e["Evento"], "organizacao": c["organizacao"], "site": c["site"] or None,
                        "tipoLink": c["tipo_link"], "abrangencia": e["Abrangência"], "registros": int(e["Registros"]), "programas": int(e["Programas"]),
                        "completos": int(e["Trabalhos completos"]), "anos": {a: int(e[a]) for a in ("2021", "2022", "2023", "2024")}})
    # Notas oficiais da CAPES (coleta/notas.py), sem nenhuma estimativa do site.
    programas = [{"codigo": p["Código"], "nome": p["Programa"], "sigla": p["Sigla"], "ies": p["Instituição"], "uf": p["UF"], "nivel": p["Nível"],
                  "associativo": p["Associativo"] == "sim", "anterior": p["Nota anterior"], "nota": int(p["Nota"])} for p in ler("notas-quadrienal-2025.csv")]
    detalhar(programas)
    ligar_revistas(programas, saida + fora)
    ligar_eventos(programas, eventos)
    return {"cortes": CORTES, "comPercentis": bool(percentis), "revistas": saida, "foraDaLista": fora, "eventos": eventos, "programas": programas, "professores": professores(), "temas": {x["Linha de pesquisa"]: x["Temas"].split(" | ") for x in ler("linhas-temas.csv")}, "ciber": ciberseguranca(saida, eventos, programas)}


# O que as páginas de lista usam. O resto vai para o arquivo de detalhes, lido só na página de cada item.
LISTA = {
    "revistas": ("id", "nome", "issn", "subarea", "sociedade", "aderente", "registros", "programas", "brasil", "percentis", "estratoA", "estratoE", "foraScopus"),
    "programas": ("codigo", "nome", "sigla", "ies", "uf", "nivel", "associativo", "anterior", "nota", "cidade", "areas"),
    "eventos": ("sigla", "nome", "organizacao", "site", "tipoLink", "abrangencia", "registros", "programas"),
}


def separar(d):
    """Divide os dados em arquivos, para cada página baixar só o que usa. Devolve {nome do arquivo: conteúdo}."""
    def lista(itens, campos):
        return [{c: x[c] for c in campos if c in x} for x in itens]

    def detalhe(itens, campos):
        return {x[campos[0]]: {c: v for c, v in x.items() if c not in campos} for x in itens}

    return {
        "resumo": {"cortes": d["cortes"], "comPercentis": d["comPercentis"], "revistas": len(d["revistas"]), "foraDaLista": len(d["foraDaLista"]), "eventos": len(d["eventos"]), "programas": len(d["programas"]), "professores": sum(any("origem" not in v for v in p["programas"]) for p in d["professores"]), "professoresIncluidos": sum(all("origem" in v for v in p["programas"]) for p in d["professores"])},
        "revistas": lista(d["revistas"], LISTA["revistas"]),
        "fora-da-lista": lista(d["foraDaLista"], LISTA["revistas"]),
        "revistas-detalhes": detalhe(d["revistas"] + d["foraDaLista"], LISTA["revistas"]),
        "programas": lista(d["programas"], LISTA["programas"]),
        "programas-detalhes": detalhe(d["programas"], LISTA["programas"]),
        "eventos": lista(d["eventos"], LISTA["eventos"]),
        "eventos-detalhes": detalhe(d["eventos"], LISTA["eventos"]),
        "ciber": d["ciber"],
        "professores": d["professores"],
        "temas": d["temas"],
    }


def main():
    d = montar()
    destino = RAIZ / "site" / "src" / "generated"
    destino.mkdir(parents=True, exist_ok=True)
    for nome, conteudo in separar(d).items():
        (destino / f"{nome}.json").write_text(json.dumps(conteudo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    saida, fora = d["revistas"], d["foraDaLista"]
    print(f"{len(saida)} revistas, {sum(1 for s in saida if s['estratoA'])} com percentil; {len(fora)} fora da lista, {sum(1 for s in fora if s['estratoA'])} com percentil")


def ligar_revistas(programas, revistas):
    """Põe em cada programa as 10 revistas em que mais publicou e, em cada revista, os programas que publicaram nela."""
    ids = {i: r["id"] for r in revistas for i in r["issn"]}
    por_id = {r["id"]: r for r in revistas}
    por_programa, por_revista = {}, {}
    for x in ler("programas-revistas.csv"):
        por_programa.setdefault(x["Código"], []).append((x, int(x["Registros"])))
    for p in programas:
        itens = por_programa.get(p["codigo"], [])
        p["artigos"], p["totalRevistas"] = sum(n for _, n in itens), len(itens)
        p["porEstrato"] = por_estrato([(por_id.get(ids.get(x["ISSN"])), [int(x[a]) for a in ("2021", "2022", "2023", "2024")]) for x, _ in itens])
        p["revistas"] = []
        for x, n in itens[:10]:
            r = por_id.get(ids.get(x["ISSN"]), {})
            p["revistas"].append({"id": r.get("id"), "nome": r.get("nome") or limpar(x["Revista"]), "registros": n, "estratoA": r.get("estratoA"), "estratoE": r.get("estratoE")})
    for codigo, itens in por_programa.items():
        for x, n in itens:
            if x["ISSN"] in ids:
                por_revista.setdefault(ids[x["ISSN"]], []).append((codigo, n))
    for r in revistas:
        r.update(quem_publica(por_revista.get(r["id"], []), programas))


def por_estrato(pares):
    """Registros de artigos por ano, de 2021 a 2024, em cada estrato E. Os sem estimativa ficam em duas contas: revista aderente sem dado e revista fora da lista."""
    conta = {"estratos": [[0] * 4 for _ in range(8)], "semDado": [0] * 4, "foraDaLista": [0] * 4}
    for r, anos in pares:
        alvo = conta["estratos"][int(r["estratoE"][1]) - 1] if r and r["estratoE"] else conta["semDado" if r and r["aderente"] else "foraDaLista"]
        for i, n in enumerate(anos):
            alvo[i] += n
    return conta


def quem_publica(pares, programas):
    """Do maior para o menor, os programas com página no site. Os da base sem nota em Engenharias IV em 2025 não têm página: entram só na soma."""
    com_pagina = {p["codigo"] for p in programas}
    todos = sorted(pares, key=lambda x: -x[1])
    sem = [n for c, n in todos if c not in com_pagina]
    return {"publicam": [{"codigo": c, "registros": n} for c, n in todos if c in com_pagina], "semPagina": {"programas": len(sem), "registros": sum(sem)}}


def ligar_eventos(programas, eventos):
    """Põe em cada programa os 10 eventos em que mais publicou, só entre os da página Eventos, e em cada evento os programas que publicaram nele."""
    siglas, numeros = {e["sigla"] for e in eventos}, {e["Nº"]: e for e in ler("eventos.csv")}
    por_programa = {}
    for x in ler("programas-eventos.csv"):
        por_programa.setdefault(x["Código"], []).append((numeros[x["Nº do evento"]], int(x["Registros"])))
    for p in programas:
        itens = [(e["Sigla"], n) for e, n in por_programa.get(p["codigo"], []) if e["Tipo"] == "Científico" and int(e["Programas"]) >= 5 and e["Sigla"] in siglas]
        p["totalEventos"], p["trabalhos"] = len(itens), sum(n for _, n in itens)
        p["eventos"] = [{"sigla": s, "registros": n} for s, n in itens[:10]]
    por_evento = {}
    for codigo, itens in por_programa.items():
        for e, n in itens:
            por_evento.setdefault(e["Sigla"] if e["Tipo"] == "Científico" and int(e["Programas"]) >= 5 else None, []).append((codigo, n))
    for e in eventos:
        e.update(quem_publica(por_evento[e["sigla"]], programas))


def ciberseguranca(revistas, eventos, programas):
    """Monta a página do tema a partir da seleção manual em dados/ciberseguranca.csv. Item que não existe mais nos dados interrompe a geração."""
    itens = ler("ciberseguranca.csv")
    por = lambda tipo: [i for i in itens if i["Tipo"] == tipo]  # noqa: E731
    base = {i.strip(): r for r in ler("revistas.csv") for i in r["ISSN"].replace(";", ",").split(",")}
    ids, siglas, codigos = {r["id"] for r in revistas}, {e["sigla"] for e in eventos}, {p["codigo"] for p in programas}
    prog = por("programa com linha") + por("programa com projeto")
    faltam = [i["Chave"] for i in por("revista") if i["Chave"] not in ids] + [i["Chave"] for i in por("evento") if i["Chave"] not in siglas] + [i["Chave"] for i in prog if i["Chave"] not in codigos]
    if faltam:
        raise SystemExit(f"Item de ciberseguranca.csv ausente nos dados: {', '.join(faltam)}")
    return {"revistas": [i["Chave"] for i in por("revista")],
            "outras": [{"issn": i["Chave"], "nome": base[i["Chave"]]["Revista"], "registros": int(base[i["Chave"]]["Registros"]), "programas": int(base[i["Chave"]]["Programas"])} for i in por("outra revista")],
            "eventos": [i["Chave"] for i in por("evento")],
            "internacionais": [{"sigla": i["Chave"], "nome": i["Texto"], "site": i["Link"]} for i in por("evento internacional")],
            "programas": [{"codigo": i["Chave"], "texto": i["Texto"], "linha": i["Tipo"].endswith("linha")} for i in prog]}


def professores():
    """Uma entrada por pessoa, com os programas em que é docente permanente (coleta/professores.py) e o Lattes confirmado (coleta/lattes.py)."""
    # O nome também tem de bater: se a lista for refeita e a numeração mudar, o link some em vez de trocar de dono.
    lattes = {(x["Nº"], x["Professor"]): x["Lattes"] for x in ler("professores-lattes.csv")}
    pessoas = {}
    for x in ler("professores.csv"):
        p = pessoas.setdefault(x["Nº"], {"n": int(x["Nº"]), "nome": x["Professor"], "bolsa": "", "lattes": lattes.get((x["Nº"], x["Professor"]), ""), "programas": []})
        p["programas"].append({"codigo": x["Código"], "linhas": [i for i in x["Linhas de pesquisa"].split(" | ") if i]})
    # Vínculo que não consta na base da CAPES de 2024 e aparece na página do programa. É preenchido à mão, com a página de origem.
    # Quem já está na lista por outro programa, com o mesmo nome completo, só ganha mais um vínculo.
    # Não junta quando os dois têm Lattes e eles são diferentes, nem quando há mais de uma pessoa possível.
    conhecidos = {}
    for p in pessoas.values():
        conhecidos.setdefault(simples(p["nome"]), []).append(p)
    for x in ler("professores-incluidos.csv"):
        homonimos = conhecidos.setdefault(simples(x["Professor"]), [])
        iguais = [p for p in homonimos if x["Lattes"] and p["lattes"] == x["Lattes"]] or [p for p in homonimos if not (p["lattes"] and x["Lattes"])]
        if len(iguais) == 1:
            pessoa = iguais[0]
            pessoa["lattes"] = pessoa["lattes"] or x["Lattes"]
        else:
            n = max(p["n"] for p in pessoas.values()) + 1
            pessoa = pessoas[f"i{n}"] = {"n": n, "nome": x["Professor"], "bolsa": "", "lattes": x["Lattes"], "programas": []}
            homonimos.append(pessoa)
        pessoa["programas"].append({"codigo": x["Código"], "linhas": [v for v in x["Linhas de pesquisa"].split(" | ") if v], "origem": x["Página"], "consulta": x["Consulta"], "categoria": x["Categoria"]})
    # Bolsa vigente do CNPq (coleta/bolsas.py), pelo currículo ou, para quem não tem link, pelo nome. A DT leva a sigla antes do nível.
    vigentes = {x["Lattes"] or simples(x["Professor"]): x for x in ler("bolsas-cnpq.csv")}
    for p in pessoas.values():
        b = vigentes.get(p["lattes"] or simples(p["nome"]))
        if b:
            p["bolsa"] = f"DT {b['Nível']}".strip() if b["Modalidade"] == "DT" else b["Nível"] or "PQ"
    return sorted(pessoas.values(), key=lambda p: simples(p["nome"]))


def detalhar(programas):
    """Junta a cada programa os totais de 2024 (coleta/programas_detalhes.py), os alunos por ano (coleta/alunos.py) e o que foi lido no site dele (programas-sites.csv)."""
    resumo = {r["Código"]: r for r in ler("programas-resumo-2024.csv")}
    sites = {r["Código"]: r for r in ler("programas-sites.csv")}
    cursos, linhas = ler("programas-cursos-2024.csv"), ler("programas-linhas-2024.csv")
    alunos = {(a["Código"], a["Curso"], a["Ano"]): a for a in ler("programas-alunos.csv")}

    def por_ano(c, coluna):
        """De 2021 a 2024. Nulo: o curso ainda não existia ou, nos meses, houve menos de cinco titulados."""
        valores = [alunos.get((c["Código"], c["Curso"], a), {}).get(coluna) for a in ("2021", "2022", "2023", "2024")]
        return [int(v) if v else None for v in valores]

    for p in programas:
        r, s = resumo[p["codigo"]], sites[p["codigo"]]
        areas = {}
        for x in linhas:
            if x["Código"] == p["codigo"]:
                areas.setdefault(x["Área de concentração"], []).append(x["Linha de pesquisa"])
        p.update(cidade=r["Cidade"], rede=r["Rede"], inicio=int(r["Início"]), docentes=int(r["Docentes permanentes"]),
                 cursos=[{"nome": c["Curso"], "inicio": int(c["Início"]), "desativacao": c["Situação"] != "Em funcionamento", "novos": por_ano(c, "Novos"),
                          "matriculados": por_ano(c, "Matriculados"), "titulados": por_ano(c, "Titulados"), "meses": por_ano(c, "Meses até o título")} for c in cursos if c["Código"] == p["codigo"]],
                 areas=[{"nome": a, "linhas": v} for a, v in areas.items()],
                 site=s["Site"], coordenacao=s["Coordenação"], coordenacaoUrl=s["Página da coordenação"], selecao=s["Seleção"], selecaoUrl=s["Página da seleção"], email=s["E-mail"], aviso=s["Aviso"])


def limpar(nome):
    """Tira o sufixo de suporte e corrige siglas e conectivos dos nomes em caixa de título."""
    nome = re.sub(r"\s*\((print|online|impresso)\)$", "", nome, flags=re.I)
    nome = re.sub(r"\b(Ieee|Iet)\b", lambda m: m[0].upper(), nome)
    return re.sub(r"(?<=[^:.] )(And|Of|In|On|For|The|De|Do|Da|E|Em)(?= )", lambda m: m[0].lower(), nome)


# Grafia corrigida de nomes que vêm em maiúsculas da base da CAPES.
NOMES = {"1414-8862": "Eletrônica de Potência", "1980-6604": "Journal of Communication and Information Systems"}

if __name__ == "__main__":
    main()
