import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "coleta"))
import importar_jcr as ij  # noqa: E402

# Dados fictícios no formato do arquivo exportado.
CSV = '''"Journal Data Filtered By: Selected JCR Year: 2025"

Journal name,ISSN,eISSN,Category,2025 JIF,JIF Quartile,JIF Percentile
REVISTA A,1111-1111,2222-222x,CAT 1,"1,234.5",Q2,60.5,
REVISTA A,1111-1111,2222-222x,CAT 2,"1,234.5",Q1,80.0,
REVISTA B,N/A,3333-3333,CAT 1,<0.1,Q4,N/A,
Copyright (c) Clarivate
'''


class ImportarJCR(unittest.TestCase):
    def test_maior_percentil_e_melhor_quartil(self):
        d = ij.juntar([ij.ler_csv(CSV)])
        self.assertEqual(d["1111-1111"], {"jcr": 80.0, "fator": 1234.5, "quartil": "Q1", "ano": 2025})
        self.assertEqual(d["2222-222X"], d["1111-1111"])

    def test_sem_valor(self):
        d = ij.juntar([ij.ler_csv(CSV)])
        self.assertEqual(d["3333-3333"], {"jcr": None, "fator": None, "quartil": "Q4", "ano": 2025})
        self.assertNotIn("N/A", d)

    def test_arquivo_sem_percentil(self):
        ano, tem, linhas = ij.ler_csv("Journal name,ISSN,eISSN,2025 JIF\nA,1111-1111,,2.0\n")
        self.assertEqual((ano, tem, linhas[0]["percentil"]), (2025, False, None))

    def test_ano_mais_recente_prevalece(self):
        velho = CSV.replace("2025 JIF", "2024 JIF").replace("80.0", "99.0")
        self.assertEqual(ij.juntar([ij.ler_csv(CSV), ij.ler_csv(velho)])["1111-1111"]["jcr"], 80.0)

    def test_liga_issn_alternativo_sem_sobrescrever(self):
        d = ij.ligar({"1111-1111": {"jcr": 80.0}, "3333-3333": {"jcr": 1.0}},
                     [(["4444-4444"], ["1111-1111"]), (["3333-3333"], ["1111-1111"]), (["5555-5555"], [""])])
        self.assertEqual((d["4444-4444"]["jcr"], d["3333-3333"]["jcr"]), (80.0, 1.0))
        self.assertNotIn("5555-5555", d)

    def test_acumula_sem_perder_o_que_ja_havia(self):
        r = lambda jcr, ano: {"jcr": jcr, "ano": ano}
        d = ij.acumular({"a": r(80.0, 2025), "b": r(70.0, 2025), "c": r(60.0, 2025), "d": r(50.0, 2025)},
                        {"b": r(None, 2025), "c": r(65.0, 2026), "d": r(55.0, 2024), "e": r(1.0, 2025)})
        self.assertEqual({i: v["jcr"] for i, v in d.items()}, {"a": 80.0, "b": 70.0, "c": 65.0, "d": 50.0, "e": 1.0})

    def test_arquivo_estranho(self):
        with self.assertRaises(ValueError):
            ij.ler_csv("a,b\n1,2\n")


if __name__ == "__main__":
    unittest.main()
