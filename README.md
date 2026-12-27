# Engenharias IV: periódicos no ciclo 2025-2028

Estimativa **não oficial** do estrato de artigos em periódicos segundo o Documento de Área de Engenharias IV (Área 14) da CAPES, com a conta explicada passo a passo. A decisão final é da comissão da área.

**Situação:** Fase 1, protótipo local com 33 revistas.

## Estrutura

| Pasta | Conteúdo |
|:--|:--|
| `regras/` | Regras da Área 14 em Python, sem dependências |
| `testes/` | Testes das regras |
| `dados/` | Revistas, eventos e programas de 2021 a 2024, extraídos dos dados abertos da CAPES |
| `coleta/` | Scripts que geraram os dados e o arquivo lido pelo site |
| `site/` | Site em React, Vite e Tailwind |

## Como rodar

```bash
python -m unittest
cd site
npm install
npm run dev
```

## Dados que ficam fora do repositório

Os percentis do Scopus e do JCR são licenciados. O gerador lê `dados/privado/percentis.json`, no formato `{"0000-0000": {"scopus": 61.0, "jcr": 24.4}}`. Sem esse arquivo o site funciona, mas mostra só os ajustes da área.

## Limites

- Os cortes de percentil e parte dos ajustes são interpretação, listada na página Critérios e em `regras/area14.py`.
- Sociedades, subáreas e aderência em `dados/curadoria-prototipo.csv` aguardam validação por especialista.
- Eventos não recebem estrato: o Documento de Área não traz regra para isso.

## Crédito

Inspirado no [QualisComp](https://github.com/tardellirs/qualiscomp), de Computação. O código deste projeto é próprio.
