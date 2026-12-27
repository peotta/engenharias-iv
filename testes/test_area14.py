import unittest

from regras.area14 import classificar, nivel


class Cortes(unittest.TestCase):
    def test_limites_de_cada_faixa(self):
        casos = {100: 1, 87.5: 1, 87.4: 2, 75: 2, 74.9: 3, 62.5: 3, 62.4: 4, 50: 4, 49.9: 5,
                 37.5: 5, 37.4: 6, 25: 6, 24.9: 7, 12.5: 7, 12.4: 8, 0: 8}
        for percentil, esperado in casos.items():
            with self.subTest(percentil=percentil):
                self.assertEqual(nivel(percentil), esperado)

    def test_percentil_invalido(self):
        for p in (-1, 100.1):
            with self.assertRaises(ValueError):
                nivel(p)


class Classificacao(unittest.TestCase):
    def test_usa_o_maior_percentil(self):
        r = classificar(scopus=61, jcr=80, aderente=True)
        self.assertEqual((r.estrato_a, r.estrato_e), ("A2", "E2"))
        self.assertIn("JCR", r.passos[0].titulo)

    def test_percentil_zero_nao_e_ausencia(self):
        self.assertEqual(classificar(scopus=0).estrato_a, "A8")

    def test_sociedade_sobe_ao_terceiro(self):
        r = classificar(scopus=33, sociedade="SBMicro", aderente=True)
        self.assertEqual((r.estrato_a, r.estrato_e), ("A6", "E3"))

    def test_sociedade_nao_rebaixa(self):
        self.assertEqual(classificar(scopus=95, sociedade="X").estrato_e, "E1")

    def test_sociedade_sem_percentil(self):
        r = classificar(sociedade="SOBRAEP", aderente=True)
        self.assertEqual((r.estrato_a, r.estrato_e), (None, "E3"))
        self.assertTrue(r.alertas)

    def test_base_nacional_exige_area_afim(self):
        self.assertEqual(classificar(scopus=20, base_nacional="SciELO", area_afim=True).estrato_e, "E4")
        self.assertEqual(classificar(scopus=20, base_nacional="SciELO").estrato_e, "E7")

    def test_sociedade_prevalece_sobre_base_nacional(self):
        r = classificar(scopus=20, sociedade="X", base_nacional="SciELO", area_afim=True)
        self.assertEqual(r.estrato_e, "E3")

    def test_sem_dados_nao_inventa_estrato(self):
        r = classificar()
        self.assertEqual((r.estrato_a, r.estrato_e, r.passos), (None, None, []))

    def test_aderencia_so_gera_alerta(self):
        sim, nao = classificar(scopus=90, aderente=True), classificar(scopus=90, aderente=False)
        self.assertEqual(sim.estrato_e, nao.estrato_e)
        self.assertEqual((len(sim.alertas), len(nao.alertas)), (0, 1))


if __name__ == "__main__":
    unittest.main()
