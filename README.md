# Engenharias IV: periódicos no ciclo 2025-2028

Estimativa **não oficial** do estrato de artigos em periódicos segundo o Documento de Área de Engenharias IV (Área 14) da CAPES, com a conta explicada passo a passo. A decisão final é da comissão da área.

**Site:** https://peotta.github.io/engenharias-iv/

**Conteúdo:** 1.086 revistas, 212 eventos, 88 programas e 1.955 docentes. O estrato E é estimado só para as 535 revistas que constam na [lista de periódicos aderentes](https://ppee.unb.br/wp-content/uploads/2026/11/Periodicos_aderentes_considerados_na_avaliaA7A3o_2025_v2.pdf) publicada pelo PPEE/UnB. As outras 551 mostram apenas o que vem do percentil.

## Estrutura

| Pasta | Conteúdo |
|:--|:--|
| `regras/` | Regras da Área 14 em Python, sem dependências |
| `testes/` | Testes das regras, dos dados e do site |
| `dados/` | Revistas, eventos e programas de 2021 a 2024, extraídos dos dados abertos da CAPES, e lista de aderentes |
| `coleta/` | Scripts que geraram os dados e o arquivo lido pelo site |
| `site/` | Código do site em React, Vite e Tailwind |
| `docs/` | Site compilado, publicado pelo GitHub Pages (não editar à mão) |

## Como rodar

```bash
python -m unittest
cd site
npm install
npm run dev
```

## Percentis e fator de impacto

O site mostra o percentil do CiteScore (Scopus, da Elsevier) e o percentil e o fator de impacto do Journal Citation Reports (Clarivate), consultados em dezembro de 2026. Esses valores pertencem às duas empresas.

Os arquivos de origem e a chave da API ficam em `dados/privado/`, fora do repositório. Sem eles, ou com `python coleta/gerar_site.py --sem-percentis`, o site mostra só os ajustes da área e um campo para digitar o percentil.

Para publicar, usar `npm run publicar`, que compila em `docs/`.

## Limites

- Os cortes de percentil e parte dos ajustes não constam no Documento de Área. As escolhas estão em `regras/area14.py`.
- Sociedades e áreas afins em `dados/curadoria-prototipo.csv` cobrem só 37 revistas e aguardam validação por especialista.
- As subáreas em `dados/subareas.csv` são classificação do site, pelo título e escopo da revista. Servem só ao filtro e não alteram o estrato.
- Revistas fora da lista de aderentes têm ficha com percentil e uso pela área, sem estimativa E, quando usadas por 3 ou mais programas, entre as 10 mais usadas de algum programa ou citadas em Cibersegurança.
- A lista de aderentes se refere a 2021-2024 e não é exaustiva.
- A página de eventos traz os usados por 5 ou mais programas. Organização e links, em `dados/eventos-curadoria.csv`, aguardam validação.
- A página de programas reproduz as notas oficiais da Avaliação Quadrienal 2025, da planilha da CAPES de maio de 2026 (`coleta/notas.py`). Recursos podem mudar notas depois dessa data. Linhas de pesquisa e docentes são totais de 2024 dos dados abertos (`coleta/programas_detalhes.py`), e os alunos são contados por ano, de 2021 a 2024 (`coleta/alunos.py`). A página de docentes lista os docentes permanentes de 2024, só com nome, programa, linhas de pesquisa (`coleta/professores.py`) e bolsa de produtividade vigente em 31/12/2026 (`coleta/bolsas.py`). O link do Lattes vem da página da instituição ou, em poucos casos, da própria Plataforma Lattes, e só entra quando o nome no currículo é igual ao do docente (`coleta/lattes.py`). Quem está na página do programa e não consta na base de 2024 fica em `dados/professores-incluidos.csv`, aparece com essa fonte e não entra no total oficial. Site, coordenação e seleção foram obtidos em páginas das instituições de 27 a 29/12/2026, com a data de cada consulta em `dados/programas-sites.csv`, e envelhecem.
- Revistas e eventos contam 97 programas, os da base de 2021 a 2024. A página de programas traz os 88 com nota em Engenharias IV no resultado de 2025.
- A página de cibersegurança é uma seleção do site, em `dados/ciberseguranca.csv`, e não é exaustiva.
- Eventos não recebem estrato: o Documento de Área não traz regra para isso.

## Correções

Dados errados ou desatualizados podem ser informados em [issues](https://github.com/peotta/engenharias-iv/issues), com a página de origem do valor correto.

## Uso de Inteligência Artificial

Base: Política de Integridade Acadêmica e Uso Responsável da Inteligência Artificial da FT/UnB.

**Declaração docente.** Este projeto é mantido pelo Prof. Dr. Laerte Peotta de Melo, com apoio de IA generativa na programação, na coleta de dados públicos e na redação dos textos, sob sua supervisão, revisão e responsabilidade. As notas dos programas vêm da planilha da CAPES e os estratos são calculados pelas regras em `regras/`, sem IA no cálculo.

## Licença

O **código** é livre, sob a [licença MIT](LICENSE): pode ser usado, alterado e redistribuído, desde que o aviso de autoria seja mantido. Vale para `coleta/`, `regras/`, `site/`, `testes/` e o código compilado em `docs/`.

A licença **não cobre os dados**:

- Percentis do Scopus e do JCR e fator de impacto, presentes em `docs/`, pertencem à Elsevier e à Clarivate. Reutilizar esses valores depende das condições de cada empresa.
- Os dados de produção e dos programas em `dados/` vêm da CAPES e seguem as condições do portal de [dados abertos](https://dadosabertos.capes.gov.br).
- A lista de periódicos aderentes é a publicada pelo PPEE/UnB.

## Crédito

Inspirado no [QualisComp](https://github.com/tardellirs/qualiscomp), de Computação. O código deste projeto é próprio.
