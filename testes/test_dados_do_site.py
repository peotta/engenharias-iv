import csv
import unittest
from pathlib import Path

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


if __name__ == "__main__":
    unittest.main()
