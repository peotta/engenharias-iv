import csv
import re
import unittest
from pathlib import Path

from coleta.notas import sigla, titulo
from coleta.professores import simples
from coleta.programas_detalhes import linha

DADOS = Path(__file__).resolve().parent.parent / "dados"


def ler(nome):
    with open(DADOS / nome, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


class DadosDoSite(unittest.TestCase):
    def test_subareas_sem_repeticao_e_com_issn_conhecido(self):
        linhas = [x["ISSN"] for x in ler("subareas.csv")]
        conhecidos = {i for r in ler("revistas.csv") for i in r["ISSN"].split(", ")}
        self.assertEqual(len(linhas), len(set(linhas)))
        self.assertFalse(set(linhas) - conhecidos)
        self.assertTrue(all(x["Subárea"] for x in ler("subareas.csv")))

    def test_links_manuais_usam_o_primeiro_issn(self):
        primeiros = {r["ISSN"].split(", ")[0] for r in ler("revistas.csv")}
        manuais = [m["ISSN"] for m in ler("links-manuais.csv")]
        self.assertFalse(set(manuais) - primeiros)
        self.assertEqual(len(manuais), len(set(manuais)))

    def test_evento_com_link_diz_o_tipo(self):
        for e in ler("eventos-curadoria.csv"):
            self.assertEqual(bool(e["site"]), bool(e["tipo_link"]), e["sigla"])

    def test_descontinuadas_usam_issn_conhecido(self):
        conhecidos = {i for r in ler("revistas.csv") for i in r["ISSN"].split(", ")}
        for x in ler("descontinuadas-scopus.csv"):
            self.assertIn(x["ISSN"], conhecidos)
            self.assertTrue(x["Última cobertura"].isdigit() and x["Motivo informado"])

    def test_notas_dos_programas(self):
        notas = ler("notas-quadrienal-2025.csv")
        uteis = {p["Código"]: p for p in ler("programas.csv")}
        self.assertEqual(len(notas), len({n["Código"] for n in notas}))
        for n in notas:
            self.assertIn(n["Nota"], list("1234567"))
            self.assertEqual((n["UF"], n["Nota anterior"]), (uteis[n["Código"]]["UF"], uteis[n["Código"]]["Conceito"]))

    def test_detalhes_dos_programas(self):
        codigos = {n["Código"] for n in ler("notas-quadrienal-2025.csv")}
        for nome in ("programas-resumo-2024.csv", "programas-cursos-2024.csv", "programas-linhas-2024.csv", "programas-sites.csv"):
            linhas = ler(nome)
            self.assertEqual({x["Código"] for x in linhas}, codigos, nome)
            self.assertFalse({"NM_DISCENTE", "NM_DOCENTE", "NR_DOCUMENTO_DISCENTE"} & set(linhas[0]))
        for s in ler("programas-sites.csv"):
            for campo in ("Site", "Página da coordenação", "Página da seleção"):
                self.assertRegex(s[campo], r"^(https?://\S+)?$")
            self.assertRegex(s["E-mail"], r"^(\S+@\S+\.\S+)?$")
            self.assertNotRegex(" ".join(s.values()), "[\u2013\u2014]")

    def test_alunos_por_ano(self):
        alunos = {(x["Código"], x["Curso"], x["Ano"]): x for x in ler("programas-alunos.csv")}
        self.assertEqual(len(alunos), len(ler("programas-alunos.csv")))
        esperadas = set()
        for c in ler("programas-cursos-2024.csv"):
            esperadas |= {(c["Código"], c["Curso"], str(a)) for a in range(max(2021, int(c["Início"])), 2025)}
            for campo in ("Matriculados", "Novos", "Titulados", "Meses até o título"):
                self.assertEqual(alunos[c["Código"], c["Curso"], "2024"][campo], c[campo], c["Código"])
        self.assertEqual(set(alunos), esperadas)
        self.assertEqual(set(next(iter(alunos.values()))), {"Código", "Curso", "Ano", "Matriculados", "Novos", "Titulados", "Meses até o título"})

    def test_professores(self):
        linhas = ler("professores.csv")
        self.assertEqual(set(linhas[0]), {"Nº", "Professor", "Código", "Bolsa", "Linhas de pesquisa"})
        self.assertEqual(len(linhas), len({(x["Nº"], x["Código"]) for x in linhas}))
        conhecidas = {(x["Código"], x["Linha de pesquisa"]) for x in ler("programas-linhas-2024.csv")}
        conta = {}
        for x in linhas:
            conta[x["Código"]] = conta.get(x["Código"], 0) + 1
            self.assertIn(x["Bolsa"], ("", "2", "1D", "1C", "1B", "1A", "SR"))
            for nome in filter(None, x["Linhas de pesquisa"].split(" | ")):
                self.assertIn((x["Código"], nome), conhecidas)
        # Pode haver menos do que o total do programa, quando alguém pede para sair da lista.
        for r in ler("programas-resumo-2024.csv"):
            self.assertLessEqual(conta.get(r["Código"], 0), int(r["Docentes permanentes"]), r["Código"])

    def test_bolsas(self):
        from coleta.bolsas import nivel
        linhas = ler("bolsas-cnpq.csv")
        docentes = {(x["Professor"], x["Lattes"]) for a in ("professores-lattes.csv", "professores-incluidos.csv") for x in ler(a)}
        nomes = {x["Professor"] for a in ("professores.csv", "professores-incluidos.csv") for x in ler(a)}
        self.assertEqual(len(linhas), len({x["Lattes"] or x["Professor"] for x in linhas}))
        for x in linhas:
            self.assertIn(x["Modalidade"], ("PQ", "DT"))
            self.assertIn(x["Nível"], ("", "SR", "A", "B", "C", "1A", "1B", "1C", "1D", "2"))
            self.assertTrue((x["Professor"], x["Lattes"]) in docentes if x["Lattes"] else x["Professor"] in nomes, x["Professor"])
        self.assertEqual([nivel(t) for t in ("1D", "Bolsista de Produtividade em Pesquisa FAPES/CNPq - PQ Nível C", "Bolsista Produtividade FAPEMIG/CNPq", "")], ["1D", "C", "", ""])

    def test_temas(self):
        temas = {x["Linha de pesquisa"]: x["Temas"].split(" | ") for x in ler("linhas-temas.csv")}
        self.assertEqual(len(temas), len(ler("linhas-temas.csv")))
        self.assertEqual(len({t for v in temas.values() for t in v}), 22)
        # Linha nova tem de receber tema, e linha que deixou de existir sai da tabela.
        usadas = {i for a in ("professores.csv", "professores-incluidos.csv") for x in ler(a) for i in x["Linhas de pesquisa"].split(" | ") if i}
        self.assertEqual(usadas, set(temas))

    def test_lattes(self):
        nomes = {x["Nº"]: x["Professor"] for x in ler("professores.csv")}
        linhas = ler("professores-lattes.csv")
        for coluna in ("Nº", "Lattes"):
            self.assertEqual(len(linhas), len({x[coluna] for x in linhas}))
        for x in linhas:
            self.assertEqual(nomes[x["Nº"]], x["Professor"])
            self.assertRegex(x["Lattes"], r"^[0-9]{16}$")
            self.assertTrue(x["Página"].startswith("http"))
            self.assertIn(x["Conferência"], ("página do programa", "vínculo no currículo", "vínculo no currículo, nome com grafia diferente"))

    def test_professores_incluidos(self):
        chave = lambda x: (simples(x["Professor"]), x["Código"])
        base, incluidos = {chave(x) for x in ler("professores.csv")}, ler("professores-incluidos.csv")
        com_lattes = [(x["Lattes"], x["Código"]) for x in incluidos if x["Lattes"]]
        self.assertEqual(len(com_lattes), len(set(com_lattes)))
        self.assertEqual(len(incluidos), len({chave(x) for x in incluidos}))
        conhecidas = {(x["Código"], x["Linha de pesquisa"]) for x in ler("programas-linhas-2024.csv")}
        donos = {x["Lattes"]: simples(x["Professor"]) for x in ler("professores-lattes.csv")}
        for x in incluidos:
            self.assertNotIn(chave(x), base)
            # Um currículo tem um só nome, tanto na lista de base quanto entre os incluídos.
            self.assertEqual(donos.setdefault(x["Lattes"], chave(x)[0]) if x["Lattes"] else chave(x)[0], chave(x)[0])
            self.assertRegex(x["Página"], "^https?://")
            self.assertRegex(x["Lattes"], r"^([0-9]{16})?$")
            self.assertIn(x["Categoria"], ("", "Permanente", "Colaborador"))
            for nome in filter(None, x["Linhas de pesquisa"].split(" | ")):
                self.assertIn((x["Código"], nome), conhecidas)

    def test_regras_do_lattes(self):
        from coleta.lattes import confirmar
        p = [{"Nº": str(n), "Professor": nome, "Código": c} for n, nome, c in [(1, "Jose da Silva Junior", "A"), (2, "Ana Lima", "A"), (3, "Rui Reis", "A"), (4, "Rui Reis", "A"), (5, "Eva Luz", "B")]]
        titulares = {"1": "José da Silva Jr", "2": "Ana Lima", "3": "Ana Lima", "4": "Rui Reis", "5": "Eva Luz", "6": "Eva M. Luz"}
        candidatos = [{"Código": c, "Página": "http://x", "Lattes": i} for c, i in [("A", "1"), ("A", "2"), ("A", "3"), ("A", "4"), ("A", "5"), ("B", "6")]]
        # Só o primeiro é certo: os outros têm dois currículos, homônimo, página de outro programa ou nome diferente.
        self.assertEqual(confirmar(p, candidatos, titulares), {"1": ("1", "http://x")})

    def test_revistas_por_programa(self):
        soma = {}
        for x in ler("programas-revistas.csv"):
            soma[x["ISSN"]] = soma.get(x["ISSN"], 0) + int(x["Registros"])
        for r in ler("revistas.csv"):
            self.assertEqual(sum(soma.get(i, 0) for i in re.findall(r"[0-9]{4}-[0-9]{3}[0-9Xx]", r["ISSN"].upper())), int(r["Registros"]), r["Revista"])

    def test_anos_das_revistas_por_programa(self):
        anos, soma = ("2021", "2022", "2023", "2024"), {}
        for x in ler("programas-revistas.csv"):
            self.assertEqual(sum(int(x[a]) for a in anos), int(x["Registros"]))
            for a in anos:
                soma[x["ISSN"], a] = soma.get((x["ISSN"], a), 0) + int(x[a])
        for r in ler("revistas.csv"):
            for a in anos:
                self.assertEqual(sum(soma.get((i, a), 0) for i in re.findall(r"[0-9]{4}-[0-9]{3}[0-9X]", r["ISSN"].upper())), int(r[a]), r["Revista"])

    def test_eventos_por_programa(self):
        soma, programas = {}, {}
        linhas = ler("programas-eventos.csv")
        self.assertEqual(len(linhas), len({(x["Código"], x["Nº do evento"]) for x in linhas}))
        for x in linhas:
            soma[x["Nº do evento"]] = soma.get(x["Nº do evento"], 0) + int(x["Registros"])
            programas[x["Nº do evento"]] = programas.get(x["Nº do evento"], 0) + 1
        for e in ler("eventos.csv"):
            self.assertEqual((soma[e["Nº"]], programas[e["Nº"]]), (int(e["Registros"]), int(e["Programas"])), e["Evento"])

    def test_ciberseguranca(self):
        itens = ler("ciberseguranca.csv")
        self.assertEqual(len(itens), len({(i["Tipo"], i["Chave"]) for i in itens}))
        notas = {n["Código"] for n in ler("notas-quadrienal-2025.csv")}
        linhas = {(x["Código"], x[c]) for x in ler("programas-linhas-2024.csv") for c in ("Área de concentração", "Linha de pesquisa")}
        for i in itens:
            if i["Tipo"].startswith("programa"):
                self.assertIn(i["Chave"], notas)
            if i["Tipo"] == "programa com linha":
                self.assertIn((i["Chave"], i["Texto"]), linhas)
            if i["Tipo"] == "evento internacional":
                self.assertRegex(i["Link"], r"^https://")

    def test_linha_de_pesquisa(self):
        self.assertEqual(linha("ELETRONICA DE POTENCIA (AF)"), "Eletrônica de potência")
        self.assertEqual(linha("EPCE - ELETRÔNICA DE POTÊNCIA."), "Eletrônica de potência")

    def test_nomes_de_programas(self):
        self.assertEqual(titulo("ENGENHARIA  ELETRICA E DE COMPUTAÇÃO"), "Engenharia Elétrica e de Computação")
        self.assertEqual([sigla(s) for s in ("UNB", "USP-SÃO CARLOS", "CEFET-RJ", "PUC-RIO")], ["UnB", "USP-São Carlos", "CEFET-RJ", "PUC-Rio"])


if __name__ == "__main__":
    unittest.main()
