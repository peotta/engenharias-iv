import contextlib
import io
import json
import sys
import tempfile
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "coleta"))
import percentis_scopus as ps  # noqa: E402


def ano(a, status, *percentis):
    return {"@year": str(a), "@status": status, "citeScoreInformationList": [{"citeScoreInfo": [
        {"citeScoreSubjectRank": [{"subjectCode": "1", "percentile": str(p)} for p in percentis]}]}]}


def resposta(*anos):
    return {"serial-metadata-response": {"entry": [{"citeScoreYearInfoList": {"citeScoreYearInfo": list(anos)}}]}}


class Extrair(unittest.TestCase):
    def test_usa_ultimo_ano_completo_e_maior_percentil(self):
        self.assertEqual(ps.extrair(resposta(ano(2026, "In-Progress", 99), ano(2025, "Complete", 40, 70), ano(2024, "Complete", 90))), (2025, 70.0))

    def test_sem_percentil(self):
        self.assertIsNone(ps.extrair(resposta(ano(2025, "Complete"))))
        self.assertIsNone(ps.extrair(None))


class Coleta(unittest.TestCase):
    def rodar(self, destino, consulta):
        tela = io.StringIO()
        with patch.object(ps, "DESTINO", destino), patch.object(ps, "ler_chave", return_value="SEGREDO"), \
                patch.object(ps, "consultar", side_effect=consulta) as c, patch.object(ps.time, "sleep"), \
                patch.object(sys, "argv", ["x"]), contextlib.redirect_stdout(tela):
            try:
                ps.main()
            except SystemExit:
                pass
        return c.call_count, tela.getvalue()

    def test_grava_retoma_e_nao_mostra_dados(self):
        with tempfile.TemporaryDirectory() as d:
            destino = Path(d) / "p.json"
            ok = resposta(ano(2025, "Complete", 73))
            respostas = iter([ok, ok, SystemExit("limite")])
            n, _ = self.rodar(destino, lambda *a: (_ for _ in ()).throw(r) if isinstance(r := next(respostas), SystemExit) else r)
            self.assertEqual((n, len(json.loads(destino.read_text(encoding="utf-8")))), (3, 2))
            n, tela = self.rodar(destino, lambda *a: ok)
            self.assertEqual(n, 3)
            self.assertIn("Com percentil: 5", tela)
            self.assertNotIn("73", tela)
            self.assertNotIn("SEGREDO", tela)

    def test_erro_da_api_nao_repete_a_chave(self):
        erro = urllib.error.HTTPError("u", 429, "SEGREDO", {}, io.BytesIO(b"SEGREDO"))
        with patch("urllib.request.urlopen", side_effect=erro), self.assertRaises(SystemExit) as e:
            ps.consultar("0378-7796", "SEGREDO")
        self.assertNotIn("SEGREDO", str(e.exception))


if __name__ == "__main__":
    unittest.main()
