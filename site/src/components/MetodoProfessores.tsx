/** Etapas da lista de professores, na ordem em que foram feitas. Scripts: coleta/professores.py e coleta/lattes.py. */
const ETAPAS: [string, string][] = [
  ['Lista de base', 'Docentes informados pelos programas à CAPES como permanentes em 2024, nos dados abertos. Quem atua em mais de um programa aparece uma vez, com todos eles.'],
  ['Linhas de pesquisa', 'A base não liga o docente à linha. A ligação foi feita pelos projetos de 2024 de que ele participa naquele programa.'],
  ['Temas de pesquisa', 'As linhas têm centenas de nomes diferentes, muitos para o mesmo assunto. O site junta as parecidas em temas, só pelo nome da linha, para facilitar o filtro. Uma linha pode estar em mais de um tema. Quem não tem linha informada não aparece ao filtrar por tema.'],
  ['Currículo Lattes', 'Os links foram obtidos nas páginas dos programas e das instituições. Para quem ficou sem link, o número do currículo foi procurado em bases públicas e nos currículos de docentes já confirmados. Cada um desses links só entrou depois de conferidos, no próprio Lattes, o nome e o vínculo com a instituição, como endereço profissional ou trabalho, atual ou encerrado. Cada currículo foi consultado na Plataforma Lattes, e o link só entrou quando o nome do titular correspondia ao da CAPES. Foram ignoradas diferenças como acento, maiúscula, pontuação e a abreviação de Junior.'],
  ['Bolsa CNPq', 'O nível vem do selo de bolsista que o CNPq põe no currículo Lattes, lido em 31/12/2026. Todos os que também foram achados pelo nome na lista Bolsas em Curso do CNPq tinham o mesmo nível nas duas fontes. Quem está sem link do Lattes foi procurado nessa lista, por nome e instituição. Entram as bolsas de produtividade em pesquisa (PQ e Sênior) e em desenvolvimento tecnológico (DT), inclusive as pagas em parceria com fundações estaduais.'],
  ['Incluídos pela página do programa', 'Docentes que estão na página do programa e não constam nele pela base de 2024. Página que se sabe ser anterior a 2024 não é usada para incluir nomes. O nome completo precisa estar escrito na página ou no perfil a que ela leva. O link do Lattes só entra quando o nome do titular é igual. Sem essa confirmação, o docente aparece sem link. Quando o nome da página está abreviado ou difere do Lattes, ele só entra depois de confirmada a identidade, com o nome do Lattes. Entram com a fonte e, quando a página informa, a categoria. A linha de pesquisa só aparece quando é igual a uma das linhas informadas à CAPES. Não alteram o total oficial.'],
  ['Quem não foi incluído', 'Visitantes, temporários, aposentados, pós-doutorandos, jovens doutores apadrinhados, pesquisadores associados e docentes em credenciamento. Também ficaram de fora páginas compartilhadas por dois programas, nomes de listas que juntam docentes e pesquisadores, quando nenhuma outra página da instituição confirma que a pessoa é docente, e nomes quase iguais a um já listado. A página da UFSC, Engenharia Elétrica, serviu só para os links do Lattes: a última alteração dela é de 2016, e quem aparece só ali pode já ter saído. Alguns programas seguem só com a lista da CAPES: a página não trazia nome novo dentro destes critérios, é anterior à base de 2024, não foi encontrada ou pede verificação de segurança para abrir.'],
  ['Casos em dúvida', 'Nome que não corresponde, mais de um currículo possível ou o mesmo currículo para duas pessoas: o link não entra.'],
  ['Dados pessoais', 'Só são publicados nome, programa, linhas, bolsa de produtividade e link do Lattes. Documento, nascimento, nacionalidade e e-mail ficam de fora. Quem pedir correção ou retirada é atendido pelo contato do site.'],
];

export function MetodoProfessores() {
  return (
    <details className="rounded-lg border border-line bg-surface">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-accent sm:px-6">Metodologia: como esta lista foi feita</summary>
      <dl className="divide-y divide-line border-t border-line">
        {ETAPAS.map(([nome, texto]) => (
          <div key={nome} className="grid gap-x-6 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:px-6">
            <dt className="font-semibold">{nome}</dt>
            <dd>{texto}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-6">
        Limites: a base é de 2024, e quem saiu do programa depois disso não foi retirado da lista. Nem toda página de programa informa quando foi atualizada. Nem todo site publica o Lattes, e só parte dos programas teve a lista completada pela página. Por isso, o tamanho das listas não serve para comparar programas. Os scripts e os dados estão no <a href="https://github.com/peotta/engenharias-iv" className="underline">GitHub</a>.
      </p>
    </details>
  );
}
