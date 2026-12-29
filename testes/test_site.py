"""Confere o arquivo do site gerado sem percentis e o piso coerente com as regras."""
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "coleta"))
import gerar_site  # noqa: E402
from regras.area14 import CORTES, classificar  # noqa: E402


class SitePublico(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with patch.object(sys, "argv", ["x", "--sem-percentis"]), patch("builtins.print"):
            cls.dados = gerar_site.montar()
        cls.arquivos = gerar_site.separar(cls.dados)

    def test_nao_leva_percentil(self):
        self.assertFalse(self.dados["comPercentis"])
        for r in self.dados["revistas"]:
            self.assertIsNone(r["estratoA"])
            self.assertNotIn("percentis", r)
            self.assertFalse([p for p in r["passos"] if "Percentil" in p["titulo"]])

    def test_links_sao_enderecos_web(self):
        sites = [r["site"] for r in self.dados["revistas"] if r["site"]]
        self.assertGreater(len(sites), 400)
        self.assertTrue(all(s.startswith(("http://", "https://")) for s in sites))

    def test_eventos_sem_estrato(self):
        eventos = self.dados["eventos"]
        self.assertGreater(len(eventos), 150)
        self.assertFalse([e["sigla"] for e in eventos if e["programas"] < 5 or not e["organizacao"]])
        self.assertFalse([e["sigla"] for e in eventos if e["site"] and not e["site"].startswith(("https://", "http://"))])
        self.assertEqual(len({e["sigla"] for e in eventos}), len(eventos))
        self.assertFalse([e for e in eventos if any("estrato" in k for k in e)])

    def test_eventos_dos_programas_estao_na_pagina(self):
        siglas = {e["sigla"] for e in self.dados["eventos"]}
        for p in self.dados["programas"]:
            self.assertLessEqual({e["sigla"] for e in p["eventos"]}, siglas)
            self.assertEqual(len(p["eventos"]), min(10, p["totalEventos"]))
            self.assertFalse([e for e in p["eventos"] if set(e) != {"sigla", "registros"}])

    def test_artigos_por_estrato_somam_o_total(self):
        for p in self.dados["programas"]:
            e = p["porEstrato"]
            self.assertEqual(len(e["estratos"]), 8)
            linhas = [*e["estratos"], e["semDado"], e["foraDaLista"]]
            self.assertEqual({len(x) for x in linhas}, {4})
            self.assertEqual(sum(map(sum, linhas)), p["artigos"], p["codigo"])

    def test_programas_de_cada_evento_e_revista_somam_o_total(self):
        paginas = {p["codigo"] for p in self.dados["programas"]}
        for e in self.dados["eventos"] + self.dados["revistas"] + self.dados["foraDaLista"]:
            self.assertEqual(len(e["publicam"]) + e["semPagina"]["programas"], e["programas"], e["nome"])
            self.assertEqual(sum(x["registros"] for x in e["publicam"]) + e["semPagina"]["registros"], e["registros"], e["nome"])
            self.assertEqual(sum(e["anos"].values()), e["registros"], e["nome"])
            self.assertEqual(e["publicam"], sorted(e["publicam"], key=lambda x: -x["registros"]))
            self.assertLessEqual({x["codigo"] for x in e["publicam"]}, paginas)

    def test_arquivos_separados_nao_perdem_dados(self):
        a = self.arquivos
        for origem, lista, chave in (("revistas", "revistas", "id"), ("foraDaLista", "fora-da-lista", "id"), ("programas", "programas", "codigo"), ("eventos", "eventos", "sigla")):
            detalhes = a["revistas-detalhes" if chave == "id" else f"{origem}-detalhes"]
            self.assertEqual([{**x, **detalhes[x[chave]]} for x in a[lista]], self.dados[origem])

    def test_aderentes_e_fora_da_lista_nao_se_misturam(self):
        aderentes, fora = self.dados["revistas"], self.dados["foraDaLista"]
        self.assertTrue(all(r["aderente"] for r in aderentes))
        self.assertFalse(any(r["aderente"] or r["estratoE"] for r in fora))
        self.assertFalse({r["id"] for r in aderentes} & {r["id"] for r in fora})

    def test_ids_unicos(self):
        ids = [r["id"] for r in self.dados["revistas"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_fora_da_lista_nao_tem_estimativa(self):
        fora = self.dados["foraDaLista"]
        self.assertGreater(len(fora), 400)
        ids = {r["id"] for r in fora}
        self.assertEqual(len(ids), len(fora))
        self.assertFalse(ids & {r["id"] for r in self.dados["revistas"]})
        for r in fora:
            self.assertIsNone(r["estratoE"])
            self.assertIsNone(r["aderente"])
            self.assertNotIn("percentis", r)
        self.assertFalse([p["sigla"] for p in self.dados["programas"] for r in p["revistas"] if not r["id"]])

    def test_piso_reproduz_as_regras(self):
        """O site calcula E como o melhor entre a posição do percentil e o piso."""
        for piso, ajuste in ((None, {}), (3, {"sociedade": "X"}), (4, {"base_nacional": "SciELO", "area_afim": True})):
            for i, corte in enumerate(CORTES, 1):
                self.assertEqual(classificar(scopus=corte, **ajuste).estrato_e, f"E{min(i, piso or 8)}")


if __name__ == "__main__":
    unittest.main()
