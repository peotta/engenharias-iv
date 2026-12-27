# Coleta

Scripts usados em 27/12/2026 com os dados abertos da CAPES (Produção Intelectual, Detalhes da Produção Bibliográfica e Programas, 2021 a 2024).

Ordem: `filtrar.py`, `revistas.py`, `eventos.py`, `planilha.py saida.xlsx`, `exportar_csv.py saida.xlsx`, `gerar_site.py`.

Os quatro primeiros rodam na pasta dos arquivos baixados (`art1.csv`, `art2.csv`, `anais.csv`, `prog2021.csv` a `prog2024.csv`). `revistas.py` também lê o índice público do QualisComp em `../qualiscomp`, usado para unir ISSN impresso e eletrônico. A Fase 2 deve reuni-los em um comando único e trocar essa dependência por fonte própria.
