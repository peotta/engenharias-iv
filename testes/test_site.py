"""Confere o arquivo público do site: sem percentis e com o piso coerente com as regras."""
import json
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
        with patch.object(sys, "argv", ["x", "--publico"]), patch.object(Path, "write_text") as escrita, patch("builtins.print"):
            gerar_site.main()
        cls.dados = json.loads(escrita.call_args.args[0])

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

    def test_ids_unicos(self):
        ids = [r["id"] for r in self.dados["revistas"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_piso_reproduz_as_regras(self):
        """O site calcula E como o melhor entre a posição do percentil e o piso."""
        for piso, ajuste in ((None, {}), (3, {"sociedade": "X"}), (4, {"base_nacional": "SciELO", "area_afim": True})):
            for i, corte in enumerate(CORTES, 1):
                self.assertEqual(classificar(scopus=corte, **ajuste).estrato_e, f"E{min(i, piso or 8)}")


if __name__ == "__main__":
    unittest.main()
