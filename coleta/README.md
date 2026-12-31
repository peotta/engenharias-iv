# Coleta

Scripts usados em 27/12/2026 com os dados abertos da CAPES (Produção Intelectual, Detalhes da Produção Bibliográfica e Programas, 2021 a 2024).

Ordem: `filtrar.py`, `revistas.py`, `eventos.py`, `planilha.py saida.xlsx`, `exportar_csv.py saida.xlsx`, `gerar_site.py`.

Os quatro primeiros rodam na pasta dos arquivos baixados (`art1.csv`, `art2.csv`, `anais.csv`, `prog2021.csv` a `prog2024.csv`). `revistas.py` também lê o índice público do QualisComp em `../qualiscomp`, usado para unir ISSN impresso e eletrônico. A Fase 2 deve reuni-los em um comando único e trocar essa dependência por fonte própria.

`aderentes.py` cruza a lista de periódicos aderentes do PPEE/UnB com `dados/revistas.csv` e grava `dados/aderentes.csv`.

`links.py` busca no OpenAlex o site das revistas, testa os endereços e grava `dados/links.csv`. Correções à mão ficam em `dados/links-manuais.csv`.

`importar_jcr.py` lê os CSV exportados à mão do Journal Citation Reports em `dados/privado/jcr/` e grava percentil, quartil e fator de impacto em `dados/privado/`, fora do repositório.

`testar_chave.py` confere o acesso à API do Scopus e `percentis_scopus.py` coleta os percentis. Os dois leem a chave de `dados/privado/elsevier.txt`, fora do repositório.

`notas.py` lê a planilha da Avaliação Quadrienal 2025 e grava `dados/notas-quadrienal-2025.csv`. `programas_detalhes.py` resume os dados abertos de 2024 em `dados/programas-*-2024.csv`, só com totais. `alunos.py` conta os alunos de cada curso por ano, de 2021 a 2024, e grava `dados/programas-alunos.csv`, também só com totais. `professores.py` lista os docentes permanentes com bolsa e linhas de pesquisa em `dados/professores.csv`, sem documento, nascimento nem código da pessoa. `lattes.py` confirma na Plataforma Lattes o titular de cada currículo citado nas páginas dos programas e grava `dados/professores-lattes.csv`, com a página de origem; na dúvida, o professor fica sem link. Em 31/12/2026, os docentes sem link foram procurados em teses da BDTD, no ORCID, no Wikidata e entre os coautores e orientados dos currículos já confirmados. Só entrou o currículo com o nome correspondente e com a universidade do programa no endereço profissional ou em vínculo de trabalho, atual ou encerrado. Essas linhas têm `vínculo no currículo` na coluna Conferência. `dados/professores-incluidos.csv` traz quem não consta no programa pela base de 2024 e aparece como docente na página dele, com o nome completo; o Lattes fica em branco quando não foi possível confirmar o titular. O site mostra a fonte e a categoria, quando informada. `bolsas.py` lê no Lattes a bolsa de produtividade vigente e grava `dados/bolsas-cnpq.csv`; quem não tem link é conferido à mão na lista Bolsas em Curso do CNPq. `dados/linhas-temas.csv` agrupa as linhas de pesquisa parecidas em temas, usados no filtro da página de professores, e é atualizado à mão. `programas_revistas.py` conta em quais revistas cada programa publicou, a partir de `art14.json` de `filtrar.py`, e grava `dados/programas-revistas.csv`. `programas_eventos.py` faz o mesmo com os eventos, a partir de `ev.json` de `eventos.py`, e grava `dados/programas-eventos.csv`. `dados/programas-sites.csv` foi preenchido com páginas das instituições e é atualizado à mão.
